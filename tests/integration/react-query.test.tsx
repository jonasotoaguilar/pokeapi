import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react';
import { http } from 'msw';
import type React from 'react';
import { describe, it, expect, beforeEach, afterEach, beforeAll, afterAll } from 'vitest';
import { PokemonDetail } from '../../src/components/PokemonDetail';
import { PokemonList } from '../../src/components/PokemonList';
import { PokemonProvider } from '../../src/contexts/PokemonContext';
import { MemoryRouter } from 'react-router-dom';
import { mockPokemonListResponse, mockPokemonResponse } from '../fixtures/pokemonData';
import { server } from '../mocks/server';
import '@testing-library/jest-dom';

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0, // Disable caching for tests
      },
    },
  });

const createWrapper = (initialEntries = ['/pokemon/1']) => {
  return ({ children }: { children: React.ReactNode }) => {
    const queryClient = createTestQueryClient();
    return (
      <QueryClientProvider client={queryClient}>
        <PokemonProvider>
          <MemoryRouter initialEntries={initialEntries}>
            {children}
          </MemoryRouter>
        </PokemonProvider>
      </QueryClientProvider>
    );
  };
};

const wrapper = createWrapper();

describe('React Query Integration', () => {
  describe('Caching Behavior', () => {
    it('should cache and reuse Pokemon data', async () => {
      let requestCount = 0;
      server.use(
        http.get('https://pokeapi.co/api/v2/pokemon/1', () => {
          requestCount++;
          return Response.json(mockPokemonResponse);
        })
      );

      const { rerender } = render(<PokemonDetail />, { wrapper });

      await waitFor(() => {
        expect(screen.getByText('bulbasaur')).toBeInTheDocument();
      });
      expect(requestCount).toBe(1);

      // Rerender should use cached data
      rerender(<PokemonDetail />);

      await waitFor(() => {
        expect(screen.getByText('bulbasaur')).toBeInTheDocument();
      });
      expect(requestCount).toBe(1); // No additional request
    });

    it('should invalidate cache when data changes', async () => {
      let requestCount = 0;
      server.use(
        http.get('https://pokeapi.co/api/v2/pokemon/1', () => {
          requestCount++;
          return Response.json({
            ...mockPokemonResponse,
            height: 7 + requestCount, // Change height on each request
          });
        })
      );

      const { rerender } = render(<PokemonDetail />, { wrapper });

      await waitFor(() => {
        expect(screen.getByText(/height: 7/)).toBeInTheDocument();
      });

      // Invalidate cache and refetch
      act(() => {
        const queryClient = createTestQueryClient();
        queryClient.invalidateQueries({ queryKey: ['pokemon', 'bulbasaur'] });
      });

      rerender(
        <QueryClientProvider client={createTestQueryClient()}>
          <PokemonProvider>
            <MemoryRouter initialEntries={['/pokemon/1']}>
              <PokemonDetail />
            </MemoryRouter>
          </PokemonProvider>
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getByText(/height: 8/)).toBeInTheDocument();
      });
    });
  });

  describe('Background Refetching', () => {
    it('should refetch data when window gains focus', async () => {
      let requestCount = 0;
      server.use(
        http.get('https://pokeapi.co/api/v2/pokemon/1', () => {
          requestCount++;
          return Response.json({
            ...mockPokemonResponse,
            height: 7 + requestCount,
          });
        })
      );

      render(<PokemonDetail />, { wrapper });

      await waitFor(() => {
        expect(screen.getByText(/height: 7/)).toBeInTheDocument();
      });

      // Simulate window focus
      act(() => {
        window.dispatchEvent(new Event('focus'));
      });

      await waitFor(() => {
        expect(screen.getByText(/height: 8/)).toBeInTheDocument();
      });
    });
  });

  describe('Error Recovery', () => {
    it('should retry failed requests', async () => {
      let attemptCount = 0;
      server.use(
        http.get('https://pokeapi.co/api/v2/pokemon/1', () => {
          attemptCount++;
          if (attemptCount < 3) {
            return Response.json({ error: 'Server error' }, { status: 500 });
          }
          return Response.json(mockPokemonResponse);
        })
      );

      render(<PokemonDetail />, { wrapper });

      await waitFor(
        () => {
          expect(screen.getByText('bulbasaur')).toBeInTheDocument();
        },
        { timeout: 5000 }
      );

      expect(attemptCount).toBe(3);
    });

    it('should show error state and allow retry', async () => {
      server.use(
        http.get('https://pokeapi.co/api/v2/pokemon/1', () => {
          return Response.json({ error: 'Server error' }, { status: 500 });
        })
      );

      render(<PokemonDetail />, { wrapper });

      await waitFor(() => {
        expect(screen.getByText(/failed to load/i)).toBeInTheDocument();
      });

      const retryButton = screen.getByText('retry');
      expect(retryButton).toBeInTheDocument();
    });
  });

  describe('Optimistic Updates', () => {
    it('should perform optimistic updates for favorites', async () => {
      const favorites: string[] = ['charmander', 'squirtle'];

      server.use(
        http.get('/api/favorites', () => {
          return Response.json({ favorites }, { status: 200 });
        }),
        http.post('/api/favorites', () => {
          return Response.json({ success: true }, { status: 201 });
        })
      );

      const queryClient = createTestQueryClient();
      render(
        <QueryClientProvider client={queryClient}>
          <PokemonProvider>
            <MemoryRouter initialEntries={['/pokemon/1']}>
              <PokemonDetail />
            </MemoryRouter>
          </PokemonProvider>
        </QueryClientProvider>
      );

      // Pre-populate cache
      await queryClient.prefetchQuery({
        queryKey: ['favorites'],
        queryFn: () => Promise.resolve({ favorites }),
      });

      const favoriteButton = screen.getByLabelText('Add to favorites');

      await act(async () => {
        favoriteButton.click();
      });

      // Should immediately show as favorited (optimistic update)
      expect(screen.getByLabelText('Remove from favorites')).toBeInTheDocument();
    });
  });

  describe('Pagination Integration', () => {
    it('should handle infinite loading with React Query', async () => {
      server.use(
        http.get('https://pokeapi.co/api/v2/pokemon', ({ request }) => {
          const url = new URL(request.url);
          const offset = Number(url.searchParams.get('offset') || '0');
          const limit = 20;

          const allPokemon = Array.from({ length: 60 }, (_, i) => ({
            id: i + 1,
            name: `pokemon-${i + 1}`,
            url: `https://pokeapi.co/api/v2/pokemon/${i + 1}/`,
          }));

          return Response.json({
            count: 60,
            next:
              offset < 40
                ? `https://pokeapi.co/api/v2/pokemon?offset=${offset + limit}&limit=${limit}`
                : null,
            previous:
              offset > 0
                ? `https://pokeapi.co/api/v2/pokemon?offset=${offset - limit}&limit=${limit}`
                : null,
            results: allPokemon.slice(offset, offset + limit),
          });
        })
      );

      render(<PokemonList />, { wrapper: createWrapper(['/']) });

      await waitFor(() => {
        expect(screen.getByText('Showing 20 of 60 Pokemon')).toBeInTheDocument();
      });
    });
  });

  describe('Memory Management', () => {
    it('should cleanup queries when component unmounts', async () => {
      const queryClient = createTestQueryClient();
      const { unmount } = render(
        <QueryClientProvider client={queryClient}>
          <PokemonProvider>
            <MemoryRouter initialEntries={['/pokemon/1']}>
              <PokemonDetail />
            </MemoryRouter>
          </PokemonProvider>
        </QueryClientProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('bulbasaur')).toBeInTheDocument();
      });

      expect(queryClient.getQueryCache().getAll()).toHaveLength(1);

      unmount();

      // Query should be removed from cache
      expect(queryClient.getQueryCache().getAll()).toHaveLength(0);
    });
  });
});
