/// <reference types="vitest" />

// Las funciones de vitest están disponibles globalmente según la configuración
import { http } from 'msw';
import { pokemonApi } from '../../src/services';
import { mockPokemonListResponse, mockPokemonResponse } from '../fixtures/pokemonData';
import { server } from '../mocks/server';

describe('Pokemon API Integration', () => {

  describe('PokemonAPI.fetchPokemon', () => {
    it('should fetch Pokemon data successfully', async () => {
      server.use(
        http.get('https://pokeapi.co/api/v2/pokemon/bulbasaur', () => {
          return Response.json(mockPokemonResponse, { status: 200 });
        })
      );

      const result = await pokemonApi.getPokemonDetails('bulbasaur');
      expect(result).toEqual(mockPokemonResponse);
    });

    it('should handle network errors', async () => {
      server.use(
        http.get('https://pokeapi.co/api/v2/pokemon/bulbasaur', () => {
          // In MSW 2.x, network errors are handled differently
          return Response.error();
        })
      );

      await expect(pokemonApi.getPokemonDetails('bulbasaur')).rejects.toThrow();
    });

    it('should handle 404 errors', async () => {
      server.use(
        http.get('https://pokeapi.co/api/v2/pokemon/not-found', () => {
          return Response.json({ detail: 'Not found' }, { status: 404 });
        })
      );

      await expect(pokemonApi.getPokemonDetails('not-found')).rejects.toThrow();
    });

    it('should handle rate limiting', async () => {
      server.use(
        http.get('https://pokeapi.co/api/v2/pokemon/bulbasaur', () => {
          return new Response(JSON.stringify({ error: 'Rate limit exceeded' }), {
            status: 429,
            headers: { 'Retry-After': '60' }
          });
        })
      );

      await expect(pokemonApi.getPokemonDetails('bulbasaur')).rejects.toThrow();
    });
  });

  describe('PokemonAPI.fetchPokemonList', () => {
    it('should fetch Pokemon list with pagination', async () => {
      server.use(
        http.get('https://pokeapi.co/api/v2/pokemon', ({ request }) => {
          const url = new URL(request.url);
          const offset = url.searchParams.get('offset') || '0';
          const limit = url.searchParams.get('limit') || '20';

          return Response.json({
            ...mockPokemonListResponse,
            count: 100,
            next: `https://pokeapi.co/api/v2/pokemon?offset=${parseInt(offset) + parseInt(limit)}&limit=${limit}`,
          });
        })
      );

      const result = await pokemonApi.getPokemonList({ page: 0, limit: 20 });
      expect(result.data).toHaveLength(20);
      expect(result.total).toBe(100);
    });

    it('should handle empty results', async () => {
      server.use(
        http.get('https://pokeapi.co/api/v2/pokemon', () => {
          return Response.json({
            count: 0,
            next: null,
            previous: null,
            results: [],
          });
        })
      );

      const result = await pokemonApi.getPokemonList({ page: Math.floor(9999/20), limit: 20 });
      expect(result.data).toHaveLength(0);
      expect(result.total).toBe(0);
    });
  });

  describe('PokemonAPI.searchPokemon', () => {
    it('should search Pokemon by name', async () => {
      server.use(
        http.get('https://pokeapi.co/api/v2/pokemon', ({ request }) => {
          const url = new URL(request.url);
          const limit = url.searchParams.get('limit');
          if (limit === '1000') {
            return Response.json({
              count: 1,
              next: null,
              previous: null,
              results: [{ name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' }],
            });
          }
          return Response.json(mockPokemonListResponse);
        })
      );

      const result = await pokemonApi.searchPokemon('bulbasaur');
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('bulbasaur');
    });

    it('should handle no search results', async () => {
      server.use(
        http.get('https://pokeapi.co/api/v2/pokemon', () => {
          return Response.json({
            count: 0,
            next: null,
            previous: null,
            results: [],
          });
        })
      );

      const result = await pokemonApi.searchPokemon('nonexistent');
      expect(result).toHaveLength(0);
    });
  });

  describe('Concurrent Requests', () => {
    it('should handle multiple concurrent requests', async () => {
      server.use(
        http.get('https://pokeapi.co/api/v2/pokemon/:name', ({ params }) => {
          return new Promise((resolve) => {
            setTimeout(() => {
              resolve(Response.json({ ...mockPokemonResponse, name: params.name }));
            }, 100);
          });
        })
      );

      const pokemonNames = ['bulbasaur', 'charmander', 'squirtle'];
      const promises = pokemonNames.map((name) => pokemonApi.getPokemonDetails(name));

      const results = await Promise.all(promises);
      expect(results).toHaveLength(3);
      results.forEach((result: any, index: number) => {
        expect(result.name).toBe(pokemonNames[index]);
      });
    });

    it('should handle mixed success and failure requests', async () => {
      server.use(
        http.get('https://pokeapi.co/api/v2/pokemon/:name', ({ params }) => {
          if (params.name === 'not-found') {
            return Response.json({ detail: 'Not found' }, { status: 404 });
          }
          return Response.json({ ...mockPokemonResponse, name: params.name });
        })
      );

      const promises = [
        pokemonApi.getPokemonDetails('bulbasaur'),
        pokemonApi.getPokemonDetails('not-found'),
        pokemonApi.getPokemonDetails('charmander'),
      ];

      const results = await Promise.allSettled(promises);
      expect(results[0].status).toBe('fulfilled');
      expect(results[1].status).toBe('rejected');
      expect(results[2].status).toBe('fulfilled');
    });
  });

  describe('Caching Integration', () => {
    it('should respect cache headers', async () => {
      let requestCount = 0;
      server.use(
        http.get('https://pokeapi.co/api/v2/pokemon/bulbasaur', () => {
          requestCount++;
          return new Response(JSON.stringify(mockPokemonResponse), {
            status: 200,
            headers: { 'Cache-Control': 'max-age=3600' }
          });
        })
      );

      // First request
      await pokemonApi.getPokemonDetails('bulbasaur');
      expect(requestCount).toBe(1);

      // Second request should use cache
      await pokemonApi.getPokemonDetails('bulbasaur');
      expect(requestCount).toBe(1); // Still 1 if caching works
    });
  });

  describe('Timeout Handling', () => {
    it('should handle request timeouts', async () => {
      server.use(
        http.get('https://pokeapi.co/api/v2/pokemon/bulbasaur', () => {
          return new Promise((resolve) => {
            setTimeout(() => {
              resolve(Response.json(mockPokemonResponse));
            }, 10000);
          });
        })
      );

      await expect(pokemonApi.getPokemonDetails('bulbasaur')).rejects.toThrow();
    });
  });
});
