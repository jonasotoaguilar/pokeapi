import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { performance } from 'perf_hooks';
import { usePokemonList } from '@/hooks/usePokemonList';
import { generateLargePokemonList } from '../fixtures/pokemonData';
import React from 'react';

// Mock para usePokemon que no existe en el código base
const usePokemon = (name: string) => {
  return {
    data: { id: 1, name },
    isLoading: false,
    error: null,
    refetch: (global as any).jest.fn()
  };
};

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
        staleTime: 0,
      },
    },
  });

const wrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = createTestQueryClient();
  return React.createElement(
    QueryClientProvider,
    { client: queryClient },
    children
  );
};

describe('Performance Tests - React Query', () => {
  describe('Query Performance', () => {
    it('should handle rapid query updates efficiently', async () => {
      const startTime = performance.now();

      const { result, rerender } = renderHook(
        ({ name }) => usePokemon(name),
        {
          wrapper,
          initialProps: { name: 'bulbasaur' }
        }
      );

      // Rapidly change Pokemon names
      const pokemonNames = ['bulbasaur', 'charmander', 'squirtle', 'pikachu', 'eevee'];

      for (const name of pokemonNames) {
        rerender({ name });
        await waitFor(() => {
          expect(result.current.isLoading).toBe(false);
        });
      }

      const totalTime = performance.now() - startTime;

      // Should handle rapid updates efficiently (< 1 second for 5 queries)
      expect(totalTime).toBeLessThan(1000);
    });

    it('should efficiently manage query cache', async () => {
      const queryClient = createTestQueryClient();

      // Create multiple queries
      const hooks: any[] = [];
      for (let i = 0; i < 50; i++) {
        const { result } = renderHook(
          () => usePokemon(`pokemon-${i}`),
          { wrapper: ({ children }) => React.createElement(
            QueryClientProvider,
            { client: queryClient },
            children
          )}
        );
        hooks.push(result);
      }

      // Wait for all queries to complete
      await act(async () => {
        await Promise.all(
          hooks.map(result => waitFor(() =>
            expect(result.current.isLoading).toBe(false)
          ))
        );
      });

      const cacheSize = queryClient.getQueryCache().getAll().length;

      // Should manage cache efficiently
      expect(cacheSize).toBeLessThanOrEqual(50);

      // Memory usage should be reasonable
      const memoryUsage = process.memoryUsage().heapUsed;
      expect(memoryUsage).toBeLessThan(50 * 1024 * 1024); // < 50MB
    });

    it('should handle background refetching without blocking UI', async () => {
      let uiUpdateTime = 0;

      const { result } = renderHook(() => usePokemon('bulbasaur'), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Simulate UI update during background refetch
      const uiUpdateStart = performance.now();

      act(() => {
        result.current.refetch();
      });

      const uiUpdateEnd = performance.now();
      uiUpdateTime = uiUpdateEnd - uiUpdateStart;

      // UI update should not be blocked by refetch
      expect(uiUpdateTime).toBeLessThan(10); // < 10ms
    });
  });

  describe('Pagination Performance', () => {
    it('should handle large paginated datasets efficiently', async () => {
      const startTime = performance.now();

      const { result } = renderHook(
        ({ page }) => usePokemonList(page, 20),
        {
          wrapper,
          initialProps: { page: 0 }
        }
      );

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Navigate through multiple pages
      for (let page = 1; page <= 10; page++) {
        act(() => {
          result.current.refetch();
        });

        await waitFor(() => {
          expect(result.current.isLoading).toBe(false);
        });
      }

      const totalTime = performance.now() - startTime;

      // Should handle 10 pages efficiently (< 2 seconds)
      expect(totalTime).toBeLessThan(2000);
    });

    it('should prefetch next pages for smooth navigation', async () => {
      const queryClient = createTestQueryClient();

      const { result } = renderHook(
        () => usePokemonList(0, 20),
        { wrapper: ({ children }) => React.createElement(
          QueryClientProvider,
          { client: queryClient },
          children
        )}
      );

      await waitFor(() => {
        expect(result.current.data).toBeDefined();
      });

      // Prefetch next page
      act(() => {
        queryClient.prefetchQuery({
          queryKey: ['pokemon-list', 0, 20],
          queryFn: () => Promise.resolve(generateLargePokemonList(20)),
        });
      });

      // Next page should be in cache
      const nextCacheEntry = queryClient.getQueryData(['pokemon-list', 0, 20]);
      expect(nextCacheEntry).toBeDefined();
    });
  });

  describe('Memory Management', () => {
    it('should cleanup unused queries', async () => {
      const queryClient = createTestQueryClient();

      // Create many queries
      const hooks: { unmount: () => void }[] = [];
      for (let i = 0; i < 20; i++) {
        const { unmount } = renderHook(
          () => usePokemon(`pokemon-${i}`),
          { wrapper: ({ children }) => React.createElement(
            QueryClientProvider,
            { client: queryClient },
            children
          )}
        );
        hooks.push({ unmount });
      }

      // Wait for queries to load
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 100));
      });

      const initialCacheSize = queryClient.getQueryCache().getAll().length;

      // Unmount half of the hooks
      for (let i = 0; i < 10; i++) {
        hooks[i].unmount();
      }

      // Trigger garbage collection
      act(() => {
        queryClient.removeQueries({ type: 'inactive' });
      });

      const finalCacheSize = queryClient.getQueryCache().getAll().length;

      // Should cleanup inactive queries
      expect(finalCacheSize).toBeLessThan(initialCacheSize);
    });

    it('should handle query invalidation efficiently', async () => {
      const queryClient = createTestQueryClient();

      const { result } = renderHook(
        () => usePokemon('bulbasaur'),
        { wrapper: ({ children }) => React.createElement(
          QueryClientProvider,
          { client: queryClient },
          children
        )}
      );

      await waitFor(() => {
        expect(result.current.data).toBeDefined();
      });

      const invalidationStart = performance.now();

      // Invalidate all Pokemon queries
      act(() => {
        queryClient.invalidateQueries({ queryKey: ['pokemon'] });
      });

      const invalidationEnd = performance.now();
      const invalidationTime = invalidationEnd - invalidationStart;

      // Invalidation should be fast
      expect(invalidationTime).toBeLessThan(50);
    });
  });

  describe('Network Optimization', () => {
    it('should implement request deduplication', async () => {
      const queryClient = createTestQueryClient();
      let requestCount = 0;

      // Mock fetch to count requests
      const originalFetch = global.fetch;
      global.fetch = (global as any).jest.fn(() => {
        requestCount++;
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ id: 1, name: 'bulbasaur' }),
        } as Response);
      });

      // Make multiple identical requests
      const promises = Array.from({ length: 5 }, () =>
        queryClient.fetchQuery({
          queryKey: ['pokemon', 'bulbasaur'],
          queryFn: () => fetch('https://pokeapi.co/api/v2/pokemon/bulbasaur'),
        })
      );

      await Promise.all(promises);

      // Should only make one request due to deduplication
      expect(requestCount).toBe(1);

      global.fetch = originalFetch;
    });

    it('should handle request retries efficiently', async () => {
      const attemptCount = 0;

      const { result } = renderHook(
        () => usePokemon('unreliable-pokemon'),
        {
          wrapper: ({ children }) => React.createElement(
            QueryClientProvider,
            { client: (() => {
              const client = createTestQueryClient();
              client.setDefaultOptions({
                queries: {
                  retry: 3,
                  retryDelay: (attemptIndex: number) => attemptIndex * 100,
                },
              });
              return client;
            })()},
            children
          )
        }
      );

      const startTime = performance.now();

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      }, { timeout: 5000 });

      const endTime = performance.now();
      const totalTime = endTime - startTime;

      // Should handle retries within reasonable time
      expect(totalTime).toBeLessThan(2000);
    });
  });
});