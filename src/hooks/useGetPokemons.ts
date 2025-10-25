import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import {
  Pokemon,
  PokemonDetail,
  PokemonQueryResponse,
  PokemonDetailsVariables,
  RawPokemonData,
  PokemonType,
} from '../types/pokemon';

export const GET_POKEMONS = gql`
  query GetPokemons($search: String, $limit: Int!, $offset: Int!) {
    pokemon(
      limit: $limit
      offset: $offset
      order_by: { id: asc }
      where: {
        pokemonspecy: {
          pokemonspeciesnames: { language: { name: { _eq: "en" } }, name: { _regex: $search } }
        }
      }
    ) {
      id
      pokemonspecy {
        pokemonspeciesnames(where: { language: { name: { _eq: "en" } } }) {
          name
        }
      }
      pokemonsprites {
        sprites(path: "other.official-artwork.front_default")
      }
      pokemontypes {
        type {
          typenames(where: { language: { name: { _eq: "en" } } }) {
            name
          }
        }
      }
    }
    pokemon_aggregate(
      where: {
        pokemonspecy: {
          pokemonspeciesnames: { language: { name: { _eq: "en" } }, name: { _regex: $search } }
        }
      }
    ) {
      aggregate {
        count
      }
    }
  }
`;

export const GET_POKEMON_DETAILS = gql`
  query GetPokemonDetails($id: Int!) {
    pokemon(where: { id: { _eq: $id } }) {
      id
      pokemonspecy {
        pokemonspeciesnames(where: { language: { name: { _eq: "en" } } }) {
          name
        }
        capture_rate
      }
      pokemonsprites {
        sprites(path: "other.official-artwork.front_default")
      }
      pokemontypes {
        type {
          typenames(where: { language: { name: { _eq: "en" } } }) {
            name
          }
        }
      }
      weight
      height
      pokemonstats {
        base_stat
        stat {
          name
        }
      }
    }
  }
`;

// Search should be done client-side for the mid-level assessment. Uncomment for the senior assessment.
export const useGetPokemons = (
  page: number = 1,
  pageSize: number = 20,
  search?: string,
): {
  data: Pokemon[];
  loading: boolean;
  error: useQuery.Result['error'];
  totalCount: number;
} => {
  const offset = (page - 1) * pageSize;
  const searchRegex = search ? `(?i).*${search}.*` : '';

  const { data, loading, error } = useQuery<PokemonQueryResponse>(GET_POKEMONS, {
    variables: {
      search: searchRegex,
      limit: pageSize,
      offset,
    },
  });

  return {
    data:
      data?.pokemon?.map(
        (p: RawPokemonData): Pokemon => ({
          id: p.id,
          name: p.pokemonspecy.pokemonspeciesnames?.[0]?.name || 'Unknown',
          types:
            p.pokemontypes
              ?.map((pt: PokemonType) => pt.type.typenames?.[0]?.name)
              .filter(Boolean) || [],
          sprite: p.pokemonsprites?.[0]?.sprites || '',
        }),
      ) ?? [],
    loading,
    error,
    totalCount: data?.pokemon_aggregate?.aggregate?.count ?? 0,
  };
};

export const useGetPokemonDetails = (
  id?: number,
): {
  data: PokemonDetail | null;
  loading: boolean;
  error: useQuery.Result['error'];
} => {
  const { data, loading, error } = useQuery<PokemonQueryResponse, PokemonDetailsVariables>(
    GET_POKEMON_DETAILS,
    {
      variables: { id },
      skip: !id,
    },
  );

  const pokemon = data?.pokemon?.[0];

  return {
    data: pokemon
      ? {
          id: pokemon.id,
          name: pokemon.pokemonspecy?.pokemonspeciesnames?.[0]?.name || 'Unknown',
          types:
            pokemon.pokemontypes
              ?.map((pt: PokemonType) => pt.type.typenames?.[0]?.name)
              .filter(Boolean) || [],
          sprite: pokemon.pokemonsprites?.[0]?.sprites || '',
          height: pokemon.height,
          weight: pokemon.weight,
          captureRate: pokemon.pokemonspecy?.capture_rate,
          stats: pokemon.pokemonstats || [],
        }
      : null,
    loading,
    error,
  };
};
