import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useGetPokemons } from 'src/hooks/useGetPokemons';
import { SearchBar } from 'src/components/SearchBar';
import { Pagination } from 'src/components/Pagination';
import { useStyles } from './PokemonListPage.styles';

const ITEMS_PER_PAGE = 20;
const DEBOUNCE_DELAY = 500; // milliseconds

export const PokemonListPage = () => {
  const { classes } = useStyles();
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1); // Reset to page 1 when search changes
    }, DEBOUNCE_DELAY);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data, loading, error, totalCount } = useGetPokemons(
    currentPage,
    ITEMS_PER_PAGE,
    debouncedSearch,
  );

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
  };

  const handlePokemonClick = (id: string) => {
    navigate(`/list/pokemon/${id}`);
  };

  // Show loading state for initial load or when searching
  const isSearching = loading && !!debouncedSearch;
  const isInitialLoad = loading && !debouncedSearch;

  if (error) {
    return (
      <div className={classes.root}>
        <SearchBar value={searchQuery} onChange={handleSearchChange} />
        <div className={classes.loadingContainer}>
          <p className={classes.errorText}>Error loading Pokémon: {error.message}</p>
        </div>
      </div>
    );
  }

  const hasNoResults = !loading && data.length === 0 && debouncedSearch;

  // Calculate total pages using aggregate count
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  return (
    <div className={classes.root}>
      <SearchBar value={searchQuery} onChange={handleSearchChange} />

      {isSearching && (
        <div className={classes.searchingIndicator}>
          <div className={classes.loadingSpinner} />
          <p>Searching...</p>
        </div>
      )}

      {isInitialLoad && (
        <div className={classes.loadingContainer}>
          <div className={classes.loadingSpinner} />
          <p className={classes.loadingText}>Loading Pokémon...</p>
        </div>
      )}

      {!isInitialLoad && !isSearching && hasNoResults && (
        <div className={classes.loadingContainer}>
          <p className={classes.emptyText}>
            No Pokémon found matching &ldquo;{debouncedSearch}&rdquo;. Try a different search term.
          </p>
        </div>
      )}

      {!isInitialLoad && !hasNoResults && (
        <>
          <div className={classes.pokemonList}>
            {data.map((pokemon) => (
              <div
                key={pokemon.id}
                className={classes.pokemonCard}
                onClick={() => handlePokemonClick(pokemon.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handlePokemonClick(pokemon.id);
                  }
                }}
                role="button"
                tabIndex={0}
              >
                <div className={classes.cardContent}>
                  {pokemon.sprite && (
                    <img src={pokemon.sprite} alt={pokemon.name} className={classes.pokemonImage} />
                  )}
                  <div className={classes.pokemonInfo}>
                    <div className={classes.pokemonHeader}>
                      <h3 className={classes.pokemonName}>{pokemon.name}</h3>
                      <span className={classes.pokemonNumber}>
                        #{String(pokemon.id).padStart(3, '0')}
                      </span>
                    </div>
                    <div className={classes.pokemonTypes}>
                      {pokemon.types.map((type) => (
                        <span key={type} className={classes.typeTag}>
                          {type}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          )}
        </>
      )}

      <Outlet />
    </div>
  );
};
