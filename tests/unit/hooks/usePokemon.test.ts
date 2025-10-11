import { QueryClient, type QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { rest } from 'msw';
import { usePokemon, usePokemonList, usePokemonSearch } from '@/src/hooks/usePokemon';
import { mockPokemonListResponse, mockPokemonResponse } from '../../fixtures/pokemonData';
import { server } from '../../mocks/server';

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

const wrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = createTestQueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('usePokemon', () => {
  it('should fetch Pokemon data successfully', async () => {
    const { result } = renderHook(() => usePokemon('bulbasaur'), { wrapper });

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.data).toEqual(mockPokemonResponse);
      expect(result.current.error).toBeNull();
    });
  });

  it('should handle 404 errors', async () => {
    const { result } = renderHook(() => usePokemon('not-found'), { wrapper });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.data).toBeNull();
      expect(result.current.error).toBeDefined();
    });
  });

  it('should handle server errors', async () => {
    const { result } = renderHook(() => usePokemon('server-error'), { wrapper });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.data).toBeNull();
      expect(result.current.error).toBeDefined();
    });
  });

  it('should cache results', async () => {
    const { result, rerender } = renderHook(() => usePokemon('bulbasaur'), { wrapper });

    await waitFor(() => {
      expect(result.current.data).toEqual(mockPokemonResponse);
    });

    // Rerender should use cached data
    rerender();
    expect(result.current.isLoading).toBe(false);
    expect(result.current.data).toEqual(mockPokemonResponse);
  });

  it('should refetch when name changes', async () => {
    const { result, rerender } = renderHook(
      ({ name }) => usePokemon(name),
      {
        wrapper,
        initialProps: { name: 'bulbasaur' }
      }
    );

    await waitFor(() => {
      expect(result.current.data).toEqual(mockPokemonResponse);
    });

    rerender({ name: 'pikachu' });
    expect(result.current.isLoading).toBe(true);
  });

  it('should handle empty name', () => {
    const { result } = renderHook(() => usePokemon(''), { wrapper });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.data).toBeNull();
    expect(result.current.error).toBeNull();
  });
});

describe('usePokemonList', () => {
  it('should fetch Pokemon list successfully', async () => {
    const { result } = renderHook(() => usePokemonList(), { wrapper });

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.data).toEqual(mockPokemonListResponse);
      expect(result.current.error).toBeNull();
    });
  });

  it('should fetch with custom pagination', async () => {
    const { result } = renderHook(() => usePokemonList({ offset: 20, limit: 10 }), { wrapper });

    await waitFor(() => {
      expect(result.current.data?.results).toHaveLength(10);
    });
  });

  it('should handle pagination correctly', async () => {
    const { result, rerender } = renderHook(
      ({ offset }) => usePokemonList({ offset, limit: 20 }),
      {
        wrapper,
        initialProps: { offset: 0 }
      }
    );

    await waitFor(() => {
      expect(result.current.data?.results).toHaveLength(20);
    });

    rerender({ offset: 20 });
    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.data?.results).toHaveLength(20);
    });
  });

  it('should cache paginated results', async () => {
    const { result } = renderHook(() => usePokemonList({ offset: 0, limit: 20 }), { wrapper });

    await waitFor(() => {
      expect(result.current.data).toEqual(mockPokemonListResponse);
    });

    // Subsequent calls with same params should use cache
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isFetching).toBe(false);
  });

  it('should handle network errors', async () => {
    server.use(
      rest.get('https://pokeapi.co/api/v2/pokemon', (req, res, ctx) => {
        return res.networkError('Network error');
      })
    );

    const { result } = renderHook(() => usePokemonList(), { wrapper });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeDefined();
    });
  });
});

describe('usePokemonSearch', () => {
  it('should search Pokemon successfully', async () => {
    const { result } = renderHook(() => usePokemonSearch('bulbasaur'), { wrapper });

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.data?.results).toHaveLength(1);
      expect(result.current.data?.results[0].name).toBe('bulbasaur');
      expect(result.current.error).toBeNull();
    });
  });

  it('should handle empty search query', async () => {
    const { result } = renderHook(() => usePokemonSearch(''), { wrapper });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.data?.results).toHaveLength(20); // All results
    });
  });

  it('should handle no results found', async () => {
    const { result } = renderHook(() => usePokemonSearch('nonexistent'), { wrapper });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.data?.results).toHaveLength(0);
    });
  });

  it('should debounce search queries', async () => {
    jest.useFakeTimers();
    const { result } = renderHook(() => usePokemonSearch('bulb'), { wrapper });

    // Should not immediately search
    expect(result.current.isFetching).toBe(false);

    // Fast typing should not trigger multiple searches
    result.current.refetch();
    result.current.refetch();

    jest.advanceTimersByTime(300); // Debounce delay

    await waitFor(() => {
      expect(result.current.isFetching).toBe(false);
    });

    jest.useRealTimers();
  });

  it('should handle search errors', async () => {
    server.use(
      rest.get('/api/pokemon/search', (req, res, ctx) => {
        return res.status(500);
      })
    );

    const { result } = renderHook(() => usePokemonSearch('bulbasaur'), { wrapper });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeDefined();
    });
  });

  it('should cache search results', async () => {
    const { result, rerender } = renderHook(() => usePokemonSearch('bulbasaur'), { wrapper });

    await waitFor(() => {
      expect(result.current.data?.results).toHaveLength(1);
    });

    // Rerender with same query should use cache
    rerender();
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isFetching).toBe(false);
  });

  it('should handle invalid search parameters', async () => {
    server.use(
      rest.get('/api/pokemon/search', (req, res, ctx) => {
        return res.status(400);
      })
    );

    const { result } = renderHook(() => usePokemonSearch('bulbasaur'), { wrapper });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeDefined();
    });
  });
});