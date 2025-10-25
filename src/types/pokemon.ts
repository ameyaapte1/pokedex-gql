// Base Pokemon interface for list display
export interface Pokemon {
  id: string;
  name: string;
  types: string[];
  sprite: string;
}

// Detailed Pokemon with additional properties
export interface PokemonDetail extends Pokemon {
  height: number;
  weight: number;
  captureRate: number;
  stats: PokemonStat[];
}

// Pokemon stat interface
export interface PokemonStat {
  base_stat: number;
  stat: {
    name: string;
  };
}

// Raw GraphQL response types
export interface PokemonType {
  type: {
    typenames: Array<{ name: string }>;
  };
}

export interface RawPokemonData {
  id: string;
  pokemonspecy: {
    pokemonspeciesnames: Array<{ name: string }>;
    capture_rate: number;
  };
  pokemonsprites: Array<{ sprites: string }>;
  pokemontypes: PokemonType[];
  weight: number;
  height: number;
  pokemonstats: PokemonStat[];
}

// GraphQL query response types
export interface PokemonQueryResponse {
  pokemon: RawPokemonData[];
  pokemon_aggregate?: {
    aggregate: {
      count: number;
    };
  };
}

export interface PokemonDetailsVariables {
  id: number | undefined;
}
