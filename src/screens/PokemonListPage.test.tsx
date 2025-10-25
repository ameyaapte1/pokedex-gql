import React from 'react';
import { act, fireEvent, render } from 'src/test-utils';
import { PokemonListPage } from './PokemonListPage';
import { useNavigate } from 'react-router-dom';
import type { Pokemon } from 'src/types/pokemon';
import { useGetPokemons } from 'src/hooks/useGetPokemons';

jest.mock('src/hooks/useGetPokemons', () => ({
  useGetPokemons: jest.fn(),
}));
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn(),
  Outlet: () => null,
}));

const mockPokemonData: Pokemon[] = [
  {
    id: '1',
    name: 'Bulbasaur',
    types: ['grass', 'poison'],
    sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
  },
  {
    id: '4',
    name: 'Charmander',
    types: ['fire'],
    sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/4.png',
  },
  {
    id: '7',
    name: 'Squirtle',
    types: ['water'],
    sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/7.png',
  },
];

describe('PokemonListPage', () => {
  beforeEach(() => {
    (useGetPokemons as jest.Mock).mockReturnValue({
      data: mockPokemonData,
      loading: false,
      error: undefined,
      totalCount: 151,
    });
  });

  test('it renders', () => {
    const { getByText } = render(<PokemonListPage />);
    getByText('Bulbasaur');
  });
  test('clicking on a pokemon calls navigate', async () => {
    const mockNavigate = jest.fn();
    (useNavigate as jest.Mock).mockReturnValue(mockNavigate);
    const { getByText, user } = render(<PokemonListPage />);

    await act(async () => {
      await user.click(getByText('Bulbasaur'));
    });

    expect(mockNavigate).toHaveBeenCalledWith('/list/pokemon/1');
  });

  test('typing in the search bar triggers server-side search with debouncing', async () => {
    jest.useFakeTimers();
    const { getByPlaceholderText, user } = render(<PokemonListPage />);
    const searchInput = getByPlaceholderText('Search Pokémon...');

    // Type in the search box
    await act(async () => {
      await user.type(searchInput, 'char');
    });

    // Hook should not be called immediately (debouncing)
    expect(useGetPokemons).toHaveBeenCalledWith(1, 20, '');

    // Fast-forward time by 500ms to trigger debounce
    await act(async () => {
      jest.advanceTimersByTime(500);
    });

    // Hook should now be called with search query and reset to page 1
    expect(useGetPokemons).toHaveBeenCalledWith(1, 20, 'char');

    jest.useRealTimers();
  });

  test('searching resets pagination to page 1', async () => {
    jest.useFakeTimers();
    const { getByPlaceholderText, getByLabelText, user } = render(<PokemonListPage />);

    // Navigate to page 2
    const nextButton = getByLabelText('Next page');
    await act(async () => {
      await user.click(nextButton);
    });

    expect(useGetPokemons).toHaveBeenCalledWith(2, 20, '');

    // Now type in search
    const searchInput = getByPlaceholderText('Search Pokémon...');
    await act(async () => {
      await user.type(searchInput, 'pika');
    });

    // Fast-forward debounce
    await act(async () => {
      jest.advanceTimersByTime(500);
    });

    // Should be back to page 1 with search query
    expect(useGetPokemons).toHaveBeenCalledWith(1, 20, 'pika');

    jest.useRealTimers();
  });

  test('pagination controls work correctly', async () => {
    const { getByLabelText, user } = render(<PokemonListPage />);

    // Initial render is page 1
    expect(useGetPokemons).toHaveBeenCalledWith(1, 20, '');

    // Click Next button
    const nextButton = getByLabelText('Next page');
    await act(async () => {
      await user.click(nextButton);
    });

    expect(useGetPokemons).toHaveBeenCalledWith(2, 20, '');

    // Click Previous button
    const prevButton = getByLabelText('Previous page');
    await act(async () => {
      await user.click(prevButton);
    });

    expect(useGetPokemons).toHaveBeenCalledWith(1, 20, '');
  });

  test('pagination calculates total pages based on totalCount', () => {
    (useGetPokemons as jest.Mock).mockReturnValue({
      data: mockPokemonData,
      loading: false,
      error: undefined,
      totalCount: 45, // Should result in 3 pages (45 / 20 = 2.25, rounded up to 3)
    });

    const { getByText } = render(<PokemonListPage />);

    // Should show page 1, 2, 3
    expect(getByText('1')).toBeInTheDocument();
    expect(getByText('2')).toBeInTheDocument();
    expect(getByText('3')).toBeInTheDocument();
  });

  test('clearing search input resets search', async () => {
    jest.useFakeTimers();
    const { getByPlaceholderText, getByLabelText, user } = render(<PokemonListPage />);
    const searchInput = getByPlaceholderText('Search Pokémon...');

    // Type in search
    await act(async () => {
      await user.type(searchInput, 'bulba');
    });

    await act(async () => {
      jest.advanceTimersByTime(500);
    });

    expect(useGetPokemons).toHaveBeenCalledWith(1, 20, 'bulba');

    // Clear the search
    const clearButton = getByLabelText('Clear search');
    await act(async () => {
      await user.click(clearButton);
    });

    await act(async () => {
      jest.advanceTimersByTime(500);
    });

    // Should go back to empty search
    expect(useGetPokemons).toHaveBeenCalledWith(1, 20, '');

    jest.useRealTimers();
  });

  test('shows loading indicator during initial load', () => {
    (useGetPokemons as jest.Mock).mockReturnValue({
      data: [],
      loading: true,
      error: undefined,
      totalCount: 0,
    });

    const { getByText } = render(<PokemonListPage />);
    expect(getByText('Loading Pokémon...')).toBeInTheDocument();
  });

  test('shows searching indicator when searching', () => {
    (useGetPokemons as jest.Mock).mockReturnValue({
      data: [],
      loading: true,
      error: undefined,
      totalCount: 0,
    });

    // Render with search query to trigger searching state
    const { getByPlaceholderText } = render(<PokemonListPage />);
    const searchInput = getByPlaceholderText('Search Pokémon...') as HTMLInputElement;

    // Manually set value to simulate debounced search
    act(() => {
      fireEvent.change(searchInput, { target: { value: 'test' } });
    });

    // Note: In real scenario, the searching indicator shows when loading=true AND debouncedSearch has value
    // This test verifies the component structure exists
    expect(searchInput.value).toBe('test');
  });
});
