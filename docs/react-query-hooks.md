# React Query Hooks Documentation

This document provides comprehensive documentation for all React Query hooks used in the Pokédex application.

## Table of Contents

- [Overview](#overview)
- [Pokemon Hooks](#pokemon-hooks)
- [Search Hooks](#search-hooks)
- [Type Hooks](#type-hooks)
- [Query Keys](#query-keys)
- [Caching Strategy](#caching-strategy)
- [Error Handling](#error-handling)
- [Usage Examples](#usage-examples)

## Overview

The Pokédex application uses React Query (TanStack Query) for server state management. All hooks are centralized in `src/hooks/usePokemonList.ts` and provide a consistent API for data fetching, caching, and synchronization.

### Benefits

- **Automatic caching**: Reduces API calls and improves performance
- **Background refetching**: Keeps data fresh without blocking UI
- **Optimistic updates**: Improves perceived performance
- **Error boundary integration**: Graceful error handling
- **Loading states**: Built-in loading indicators
- **Pagination support**: Efficient data pagination

## Pokemon Hooks

### `usePokemonList(page, limit)`

Fetches a paginated list of Pokemon with filtering and sorting capabilities.

#### Parameters

- `page` (number, optional): Page number to fetch (default: 0)
- `limit` (number, optional): Number of items per page (default: 20)

#### Returns

```typescript
{
  data: PaginatedResponse<Pokemon> | undefined,
  isLoading: boolean,
  error: unknown | null,
  isFetching: boolean,
  refetch: () => void,
}
```

#### Features

- **Pagination**: Supports page-based navigation
- **Filtering**: Applies search and type filters from context
- **Sorting**: Sorts by ID, name, weight, or height
- **Caching**: 5-minute stale time, 10-minute cache time
- **Retry Logic**: Retries failed requests up to 3 times
- **Previous Data**: Keeps previous data while fetching new data

#### Usage Example

```typescript
import { usePokemonList } from '@/hooks';

function PokemonListComponent() {
  const [currentPage, setCurrentPage] = useState(0);

  const { data, isLoading, error, isFetching } = usePokemonList(
    currentPage,
    20
  );

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;

  return (
    <div>
      {data?.data.map(pokemon => (
        <PokemonCard key={pokemon.id} pokemon={pokemon} />
      ))}
      <Pagination
        current={currentPage}
        onChange={setCurrentPage}
        hasMore={data?.hasNext}
      />
    </div>
  );
}
```

### `useInfinitePokemonList(limit)`

Fetches Pokemon using infinite scroll pattern.

#### Parameters

- `limit` (number, optional): Number of items per page (default: 20)

#### Returns

```typescript
{
  data: InfiniteData<PaginatedResponse<Pokemon>> | undefined,
  isLoading: boolean,
  error: unknown | null,
  isFetching: boolean,
  isFetchingNextPage: boolean,
  fetchNextPage: () => void,
  hasNextPage: boolean,
  refetch: () => void,
}
```

#### Usage Example

```typescript
import { useInfinitePokemonList } from '@/hooks';

function InfinitePokemonList() {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useInfinitePokemonList(20);

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      {data?.pages.map((page) =>
        page.data.map((pokemon) => (
          <PokemonCard key={pokemon.id} pokemon={pokemon} />
        ))
      )}
      {hasNextPage && (
        <button onClick={handleLoadMore}>
          {isFetchingNextPage ? 'Loading...' : 'Load More'}
        </button>
      )}
    </div>
  );
}
```

### `useExtendedPokemon(pokemonId)`

Fetches extended Pokemon information with formatted data for UI components.

#### Parameters

- `pokemonId` (string | number): Pokemon ID or name

#### Returns

```typescript
{
  data: ExtendedPokemon | undefined,
  isLoading: boolean,
  error: unknown | null,
  refetch: () => void,
}
```

#### Extended Data Format

```typescript
interface ExtendedPokemon {
  id: number;
  name: string;
  image: string;
  stats: {
    hp: number;
    attack: number;
    defense: number;
    specialAttack: number;
    specialDefense: number;
    speed: number;
  };
  abilities: string[];
  description: string;
  types: PokemonType[];
}
```

#### Usage Example

```typescript
import { useExtendedPokemon } from '@/hooks';

function PokemonDetail({ pokemonId }) {
  const { data: pokemon, isLoading, error } = useExtendedPokemon(pokemonId);

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;
  if (!pokemon) return <div>Pokemon not found</div>;

  return (
    <div>
      <img src={pokemon.image} alt={pokemon.name} />
      <h1>{pokemon.name}</h1>
      <div>
        {pokemon.types.map(type => (
          <span key={type.type.name}>{type.type.name}</span>
        ))}
      </div>
      <div>
        <h3>Stats</h3>
        <div>HP: {pokemon.stats.hp}</div>
        <div>Attack: {pokemon.stats.attack}</div>
        <div>Defense: {pokemon.stats.defense}</div>
        {/* ... other stats */}
      </div>
    </div>
  );
}
```

## Search Hooks

### `usePokemonSearch(query, enabled)`

Searches Pokemon by name with debouncing support.

#### Parameters

- `query` (string): Search query
- `enabled` (boolean, optional): Whether the query is enabled (default: true)

#### Returns

```typescript
{
  data: Pokemon[] | undefined,
  isLoading: boolean,
  error: unknown | null,
  refetch: () => void,
}
```

#### Features

- **Auto-enable**: Only runs when query length > 0
- **Debouncing**: 1-minute stale time for frequent searches
- **Limited Results**: Returns up to 10 results
- **Partial Matching**: Supports partial name matching

#### Usage Example

```typescript
import { usePokemonSearch } from '@/hooks';

function PokemonSearch() {
  const [searchQuery, setSearchQuery] = useState('');

  const { data: results, isLoading } = usePokemonSearch(searchQuery);

  return (
    <div>
      <input
        type="text"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search Pokemon..."
      />
      {isLoading && <div>Searching...</div>}
      {results?.map(pokemon => (
        <div key={pokemon.id}>{pokemon.name}</div>
      ))}
    </div>
  );
}
```

## Type Hooks

### `usePokemonTypes()`

Fetches all available Pokemon types for filtering.

#### Returns

```typescript
{
  data: string[] | undefined,
  isLoading: boolean,
  error: unknown | null,
  refetch: () => void,
}
```

#### Features

- **Long-term caching**: 24-hour stale time
- **Infinite cache time**: Types rarely change
- **Filtered results**: Excludes special types (unknown, shadow, stellar)

#### Usage Example

```typescript
import { usePokemonTypes } from '@/hooks';

function TypeFilter() {
  const { data: types, isLoading } = usePokemonTypes();

  return (
    <select>
      <option value="">All Types</option>
      {types?.map(type => (
        <option key={type} value={type}>
          {type.charAt(0).toUpperCase() + type.slice(1)}
        </option>
      ))}
    </select>
  );
}
```

### `usePokemonByType(type, enabled)`

Fetches Pokemon that belong to a specific type.

#### Parameters

- `type` (string): Type name
- `enabled` (boolean, optional): Whether the query is enabled (default: true)

#### Returns

```typescript
{
  data: Pokemon[] | undefined,
  isLoading: boolean,
  error: unknown | null,
  refetch: () => void,
}
```

#### Usage Example

```typescript
import { usePokemonByType } from '@/hooks';

function PokemonByType({ type }) {
  const { data: pokemon, isLoading } = usePokemonByType(type);

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      <h2>{type} Type Pokemon</h2>
      {pokemon?.map(p => (
        <PokemonCard key={p.id} pokemon={p} />
      ))}
    </div>
  );
}
```

## Query Keys

All hooks use a consistent query key structure for cache management:

```typescript
export const pokemonKeys = {
  all: ['pokemon'] as const,
  lists: () => [...pokemonKeys.all, 'list'] as const,
  list: (filters: PokemonFilterState) => [...pokemonKeys.lists(), filters] as const,
  details: () => [...pokemonKeys.all, 'details'] as const,
  detail: (id: number) => [...pokemonKeys.details(), id] as const,
  search: (query: string) => [...pokemonKeys.all, 'search', query] as const,
  byType: (type: string) => [...pokemonKeys.all, 'type', type] as const,
};
```

### Key Structure Benefits

- **Hierarchical**: Logical grouping of related queries
- **Cache Invalidation**: Easy invalidation of related queries
- **Type Safety**: Fully typed with TypeScript
- **Predictable**: Consistent naming convention

### Cache Management Examples

```typescript
// Invalidate all Pokemon queries
queryClient.invalidateQueries({ queryKey: pokemonKeys.all });

// Invalidate only list queries
queryClient.invalidateQueries({ queryKey: pokemonKeys.lists() });

// Invalidate specific Pokemon detail
queryClient.invalidateQueries({
  queryKey: pokemonKeys.detail(25)
});

// Prefetch Pokemon list
queryClient.prefetchQuery({
  queryKey: pokemonKeys.list({}),
  queryFn: () => pokemonApi.getPokemonList(),
});
```

## Caching Strategy

### Default Configuration

```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      retry: (failureCount, error: any) => {
        if (error?.code === 'ERR_BAD_REQUEST' || error?.status === 404) return false;
        return failureCount < 3;
      },
      refetchOnWindowFocus: false,
    },
  },
});
```

### Hook-Specific Caching

| Hook | Stale Time | Cache Time | Reason |
|------|------------|------------|--------|
| `usePokemonList` | 5 min | 10 min | Moderate change frequency |
| `useExtendedPokemon` | 5 min | 15 min | Longer cache for detailed data |
| `usePokemonSearch` | 1 min | 5 min | Frequent updates expected |
| `usePokemonTypes` | 24 hours | Infinite | Rarely changes |
| `usePokemonByType` | 10 min | 30 min | Stable relationships |

### Background Refetching

All hooks support automatic background refetching when:

- Window gains focus (disabled globally)
- Network reconnects
- Component re-mounts with stale data

## Error Handling

### Error Types

```typescript
interface PokemonError {
  message: string;
  code: string;
  details?: unknown;
}
```

### Error Recovery Strategies

1. **Network Errors**: Automatic retry with exponential backoff
2. **404 Errors**: No retry, immediate error display
3. **Rate Limiting**: Exponential backoff with maximum attempts
4. **Validation Errors**: No retry, user input correction required

### Error Boundary Integration

```typescript
function ErrorBoundary({ children }) {
  return (
    <ErrorBoundary
      fallback={({ error, resetError }) => (
        <div>
          <h2>Something went wrong</h2>
          <p>{error.message}</p>
          <button onClick={resetError}>Try again</button>
        </div>
      )}
    >
      {children}
    </ErrorBoundary>
  );
}
```

## Usage Examples

### Complete Pokemon List Component

```typescript
import React, { useState } from 'react';
import { usePokemonList, usePokemonTypes } from '@/hooks';
import { usePokemonFilters } from '@/contexts';

function PokemonListPage() {
  const [currentPage, setCurrentPage] = useState(0);
  const { filters } = usePokemonFilters();

  const {
    data: pokemonData,
    isLoading,
    error,
    isFetching,
  } = usePokemonList(currentPage, 20);

  const { data: types } = usePokemonTypes();

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  if (error) {
    return (
      <div className="error-state">
        <h3>Failed to load Pokemon</h3>
        <p>{error.message}</p>
        <button onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="pokemon-list-page">
      {/* Filters */}
      <div className="filters">
        <input
          placeholder="Search Pokemon..."
          value={filters.search}
          onChange={(e) => setFilters({ search: e.target.value })}
        />
        <select
          value={filters.type}
          onChange={(e) => setFilters({ type: e.target.value })}
        >
          <option value="">All Types</option>
          {types?.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

      {/* Loading State */}
      {isLoading && currentPage === 0 && (
        <div className="loading">Loading Pokemon...</div>
      )}

      {/* Pokemon Grid */}
      <div className="pokemon-grid">
        {pokemonData?.data.map(pokemon => (
          <PokemonCard key={pokemon.id} pokemon={pokemon} />
        ))}
      </div>

      {/* Pagination */}
      {pokemonData && (
        <Pagination
          current={currentPage}
          total={pokemonData.total}
          limit={20}
          onChange={handlePageChange}
          hasNext={pokemonData.hasNext}
        />
      )}

      {/* Background Loading Indicator */}
      {isFetching && currentPage > 0 && (
        <div className="fetching-indicator">
          Loading more Pokemon...
        </div>
      )}
    </div>
  );
}
```

### Real-time Search Component

```typescript
import React, { useState, useEffect } from 'react';
import { usePokemonSearch } from '@/hooks';
import { useDebounce } from '@/hooks/useDebounce';

function PokemonSearchInput() {
  const [query, setQuery] = useState('');
  const [debouncedQuery] = useDebounce(query, 300);

  const {
    data: searchResults,
    isLoading,
    error,
  } = usePokemonSearch(debouncedQuery, debouncedQuery.length > 0);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  };

  return (
    <div className="search-container">
      <div className="search-input">
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          placeholder="Search Pokemon..."
          className="search-field"
        />
        {isLoading && (
          <div className="search-loading">Searching...</div>
        )}
      </div>

      {error && (
        <div className="search-error">
          Search failed: {error.message}
        </div>
      )}

      {searchResults && searchResults.length > 0 && (
        <div className="search-results">
          {searchResults.map(pokemon => (
            <div key={pokemon.id} className="search-result">
              <Link to={`/pokemon/${pokemon.id}`}>
                <img
                  src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`}
                  alt={pokemon.name}
                />
                <span>{pokemon.name}</span>
              </Link>
            </div>
          ))}
        </div>
      )}

      {searchResults && searchResults.length === 0 && (
        <div className="no-results">
          No Pokemon found for "{debouncedQuery}"
        </div>
      )}
    </div>
  );
}
```

### Advanced Filtering Example

```typescript
import React from 'react';
import { usePokemonList } from '@/hooks';
import { usePokemonFilters } from '@/contexts';

function AdvancedPokemonFilter() {
  const { filters, setFilters } = usePokemonFilters();

  // Apply multiple filters
  const { data, isLoading } = usePokemonList(0, 50);

  const handleFilterChange = (filterType: string, value: string) => {
    setFilters({
      [filterType]: value
    });
  };

  const handleSortChange = (sortConfig: string) => {
    const [sortBy, sortOrder] = sortConfig.split('-') as [
      'id' | 'name' | 'weight' | 'height',
      'asc' | 'desc'
    ];
    setFilters({ sortBy, sortOrder });
  };

  return (
    <div className="advanced-filter">
      <div className="filter-section">
        <label>Type:</label>
        <select
          value={filters.type}
          onChange={(e) => handleFilterChange('type', e.target.value)}
        >
          <option value="">All Types</option>
          {/* Type options */}
        </select>
      </div>

      <div className="filter-section">
        <label>Sort By:</label>
        <select
          value={`${filters.sortBy}-${filters.sortOrder}`}
          onChange={(e) => handleSortChange(e.target.value)}
        >
          <option value="id-asc">ID (Low to High)</option>
          <option value="id-desc">ID (High to Low)</option>
          <option value="name-asc">Name (A-Z)</option>
          <option value="name-desc">Name (Z-A)</option>
        </select>
      </div>

      <div className="active-filters">
        {filters.search && (
          <span className="filter-tag">
            Search: {filters.search}
            <button onClick={() => setFilters({ search: '' })}>×</button>
          </span>
        )}
        {filters.type && (
          <span className="filter-tag">
            Type: {filters.type}
            <button onClick={() => setFilters({ type: '' })}>×</button>
          </span>
        )}
      </div>

      <button
        onClick={() => setFilters({})}
        className="clear-filters"
      >
        Clear All Filters
      </button>
    </div>
  );
}
```

## Best Practices

### 1. Query Key Management

```typescript
// ✅ Good: Use structured keys
const queryKey = pokemonKeys.detail(pokemonId);

// ❌ Bad: Use string concatenation
const queryKey = `pokemon-${pokemonId}`;
```

### 2. Error Handling

```typescript
// ✅ Good: Handle loading and error states
const { data, isLoading, error } = usePokemonList();
if (isLoading) return <LoadingSpinner />;
if (error) return <ErrorMessage error={error} />;

// ❌ Bad: Ignore error handling
const { data } = usePokemonList();
return <PokemonList pokemon={data} />;
```

### 3. Data Fetching Patterns

```typescript
// ✅ Good: Use appropriate hook for the use case
const searchResults = usePokemonSearch(query);

// ❌ Bad: Use generic query when specific hook exists
const searchResults = useQuery({
  queryKey: ['search', query],
  queryFn: () => pokemonApi.searchPokemon(query),
});
```

### 4. Cache Management

```typescript
// ✅ Good: Invalidate related queries
queryClient.invalidateQueries({ queryKey: pokemonKeys.lists() });

// ❌ Bad: Invalidate everything unnecessarily
queryClient.invalidateQueries();
```

### 5. Performance Optimization

```typescript
// ✅ Good: Enable background refetching for better UX
const { data } = usePokemonList(page, limit, {
  keepPreviousData: true,
});

// ❌ Bad: Disable useful features
const { data } = usePokemonList(page, limit, {
  refetchOnMount: false,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
});
```