import { http } from 'msw';

// Mock Pokemon data
const mockPokemon = {
  id: 1,
  name: 'bulbasaur',
  height: 7,
  weight: 69,
  types: [
    {
      type: {
        name: 'grass',
        url: 'https://pokeapi.co/api/v2/type/12/',
      },
    },
    {
      type: {
        name: 'poison',
        url: 'https://pokeapi.co/api/v2/type/4/',
      },
    },
  ],
  sprites: {
    front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
    front_shiny:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/1.png',
  },
  stats: [
    {
      base_stat: 45,
      stat: {
        name: 'hp',
        url: 'https://pokeapi.co/api/v2/stat/1/',
      },
    },
    {
      base_stat: 49,
      stat: {
        name: 'attack',
        url: 'https://pokeapi.co/api/v2/stat/2/',
      },
    },
  ],
  abilities: [
    {
      ability: {
        name: 'overgrow',
        url: 'https://pokeapi.co/api/v2/ability/65/',
      },
      is_hidden: false,
    },
  ],
  species: {
    name: 'bulbasaur',
    url: 'https://pokeapi.co/api/v2/pokemon-species/1/',
  },
};

const mockPokemonList = {
  count: 1118,
  next: 'https://pokeapi.co/api/v2/pokemon?offset=20&limit=20',
  previous: null,
  results: Array.from({ length: 20 }, (_, i) => ({
    name: `pokemon-${i + 1}`,
    url: `https://pokeapi.co/api/v2/pokemon/${i + 1}/`,
  })),
};

const mockPokemonSpecies = {
  id: 1,
  name: 'bulbasaur',
  flavor_text_entries: [
    {
      flavor_text: 'A strange seed was planted on its back at birth.',
      language: {
        name: 'en',
        url: 'https://pokeapi.co/api/v2/language/9/',
      },
      version: {
        name: 'red',
        url: 'https://pokeapi.co/api/v2/version/1/',
      },
    },
  ],
  evolution_chain: {
    url: 'https://pokeapi.co/api/v2/evolution-chain/1/',
  },
  habitat: {
    name: 'grassland',
    url: 'https://pokeapi.co/api/v2/pokemon-habitat/1/',
  },
  is_legendary: false,
  is_mythical: false,
};

export const handlers = [
  // Pokemon list endpoint
  http.get('https://pokeapi.co/api/v2/pokemon', ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('offset') || '0') / 20 + 1;
    const limit = Number(url.searchParams.get('limit') || '20');

    return Response.json({
      ...mockPokemonList,
      results: mockPokemonList.results.slice((page - 1) * limit, page * limit),
    });
  }),

  // Single Pokemon endpoint
  http.get('https://pokeapi.co/api/v2/pokemon/:name', ({ params }) => {
    const { name } = params;

    if (name === 'not-found') {
      return Response.json({ detail: 'Not found' }, { status: 404 });
    }

    if (name === 'server-error') {
      return Response.json({ error: 'Internal server error' }, { status: 500 });
    }

    return Response.json({
      ...mockPokemon,
      name,
      id: name === 'bulbasaur' ? 1 : 999,
    });
  }),

  // Pokemon species endpoint
  http.get('https://pokeapi.co/api/v2/pokemon-species/:name', ({ params }) => {
    const { name } = params;

    return Response.json({
      ...mockPokemonSpecies,
      name,
    });
  }),

  // Type endpoint
  http.get('https://pokeapi.co/api/v2/type/:name', ({ params }) => {
    const { name } = params;

    return Response.json({
      id: 12,
      name,
      damage_relations: {
        double_damage_from: [{ name: 'fire', url: '' }],
        double_damage_to: [{ name: 'water', url: '' }],
        half_damage_from: [{ name: 'water', url: '' }],
        half_damage_to: [{ name: 'grass', url: '' }],
      },
      pokemon: Array.from({ length: 10 }, (_, i) => ({
        pokemon: {
          name: `${name}-${i}`,
          url: `https://pokeapi.co/api/v2/pokemon/${i}/`,
        },
      })),
    });
  }),

  // Search endpoint (custom API)
  http.get('/api/pokemon/search', ({ request }) => {
    const url = new URL(request.url);
    const query = url.searchParams.get('q');

    if (!query) {
      return Response.json({ error: 'Query parameter is required' }, { status: 400 });
    }

    const filteredResults = mockPokemonList.results.filter((pokemon) =>
      pokemon.name.includes(query.toLowerCase())
    );

    return Response.json({
      results: filteredResults,
      total: filteredResults.length,
    });
  }),

  // Favorites endpoint (custom API)
  http.get('/api/favorites', () => {
    return Response.json({
      favorites: ['bulbasaur', 'charmander', 'squirtle'],
    });
  }),

  http.post('/api/favorites', () => {
    return Response.json({ success: true }, { status: 201 });
  }),

  http.delete('/api/favorites/:name', () => {
    return Response.json({ success: true });
  }),
];
