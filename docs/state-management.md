# State Management Architecture

This document provides a comprehensive overview of the state management architecture used in the Pokédex application, covering data flow, caching strategies, and integration patterns.

## Table of Contents

- [Overview](#overview)
- [State Layers](#state-layers)
- [Pokemon Context](#pokemon-context)
- [Storage Service](#storage-service)
- [React Query Integration](#react-query-integration)
- [Data Flow Patterns](#data-flow-patterns)
- [Caching Strategy](#caching-strategy)
- [Persistence Layer](#persistence-layer)
- [Error Handling](#error-handling)
- [Performance Optimizations](#performance-optimizations)

## Overview

The Pokédex application uses a multi-layered state management approach that combines:

1. **React Query**: Server state management and caching
2. **React Context**: Global client state
3. **Local Storage**: Data persistence across sessions
4. **Local Component State**: UI-specific state

### Architecture Diagram

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Query   │    │  React Context  │    │  Local Storage  │
│                 │    │                 │    │                 │
│ • Server State  │◄──►│ • Global State  │◄──►│ • Persistence   │
│ • Caching       │    │ • User Actions  │    │ • Offline Data  │
│ • Sync          │    │ • Favorites     │    │ • Settings      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         ▲                       ▲                       ▲
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                     React Components                            │
│                                                                 │
│ • Local State (useState, useReducer)                           │
│ • Derived State (useMemo, useCallback)                         │
│ • Event Handlers                                                │
└─────────────────────────────────────────────────────────────────┘
```

## State Layers

### 1. Server State (React Query)

**Purpose**: Manage API data, caching, and synchronization

**Responsibilities**:
- Fetch data from PokéAPI
- Cache responses with configurable TTL
- Background refetching
- Error handling and retry logic
- Pagination and infinite queries

**Key Features**:
```typescript
// Global Query Client Configuration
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

**Data Flow**:
```
API Request → React Query → Component → UI
     ↑              ↓              ↓
Background     Cache        User Interaction
Refetch        Updates         Triggers
     ↑              ↓              ↓
   Server     Query Cache     Component
```

### 2. Global State (React Context)

**Purpose**: Manage application-wide state and user interactions

**Responsibilities**:
- Selected Pokemon
- User favorites
- Filter state
- Recently viewed Pokemon
- User preferences

**State Structure**:
```typescript
interface PokemonState {
  selectedPokemon: PokemonDetails | null;
  favorites: number[];
  filter: PokemonFilterState;
  recentlyViewed?: number[];
}

interface PokemonFilterState {
  type: string;
  search: string;
  sortBy: 'id' | 'name' | 'weight' | 'height';
  sortOrder: 'asc' | 'desc';
}
```

### 3. Persistent State (Local Storage)

**Purpose**: Persist data across browser sessions

**Responsibilities**:
- Favorite Pokemon
- Filter preferences
- Search history
- Recently viewed Pokemon
- App settings

**Data Flow**:
```
Component Action → Context → Storage Service → Local Storage
       ↑              ↓              ↓              ↓
   UI Update    State Update    Persist Data    Browser Storage
       ↑              ↓              ↓              ↓
   User Sees   Context Updates   Storage Sync   Session Persistence
```

### 4. Local Component State

**Purpose**: Manage UI-specific state that doesn't need to be shared

**Examples**:
- Form inputs
- Modal visibility
- Accordion states
- Temporary selections

## Pokemon Context

### Context Structure

```typescript
// Context Provider
interface PokemonContextType {
  state: PokemonState;
  actions: {
    setSelectedPokemon: (pokemon: PokemonDetails | null) => void;
    toggleFavorite: (pokemonId: number) => void;
    setFilters: (filters: Partial<PokemonFilterState>) => void;
    resetFilters: () => void;
    isFavorite: (pokemonId: number) => boolean;
    addToRecentlyViewed: (pokemonId: number) => void;
  };
}
```

### Reducer Pattern

The context uses a useReducer pattern for predictable state updates:

```typescript
type PokemonAction =
  | { type: 'SET_SELECTED_POKEMON'; payload: PokemonDetails | null }
  | { type: 'TOGGLE_FAVORITE'; payload: number }
  | { type: 'SET_FILTERS'; payload: Partial<PokemonFilterState> }
  | { type: 'RESET_FILTERS' }
  | { type: 'LOAD_FAVORITES'; payload: number[] }
  | { type: 'LOAD_FILTER_STATE'; payload: PokemonFilterState | null }
  | { type: 'ADD_TO_RECENTLY_VIEWED'; payload: number };

function pokemonReducer(state: PokemonState, action: PokemonAction): PokemonState {
  switch (action.type) {
    case 'SET_SELECTED_POKEMON':
      return { ...state, selectedPokemon: action.payload };

    case 'TOGGLE_FAVORITE':
      const isCurrentlyFavorite = state.favorites.includes(action.payload);
      const newFavorites = isCurrentlyFavorite
        ? state.favorites.filter(id => id !== action.payload)
        : [...state.favorites, action.payload];

      // Persist to storage
      if (isCurrentlyFavorite) {
        storageService.removeFromFavorites(action.payload);
      } else {
        storageService.addToFavorites(action.payload);
      }

      return { ...state, favorites: newFavorites };

    // ... other cases
  }
}
```

### Context Hooks

#### `usePokemon()`

Main hook for accessing Pokemon context:

```typescript
export function usePokemon() {
  const context = useContext(PokemonContext);
  if (context === undefined) {
    throw new Error('usePokemon must be used within a PokemonProvider');
  }
  return context;
}
```

#### Specialized Hooks

```typescript
// Selected Pokemon management
export function useSelectedPokemon() {
  const { state } = usePokemon();
  return state.selectedPokemon;
}

// Favorites management
export function useFavorites() {
  const { state, actions } = usePokemon();
  return {
    favorites: state.favorites,
    toggleFavorite: actions.toggleFavorite,
    isFavorite: actions.isFavorite,
    favoriteCount: state.favorites.length,
  };
}

// Filter management
export function usePokemonFilters() {
  const { state, actions } = usePokemon();
  return {
    filters: state.filter,
    setFilters: actions.setFilters,
    resetFilters: actions.resetFilters,
  };
}

// Recently viewed management
export function useRecentlyViewed() {
  const { actions } = usePokemon();
  return {
    addToRecentlyViewed: actions.addToRecentlyViewed,
    getRecentlyViewed: () => storageService.getRecentlyViewed(),
  };
}
```

### Provider Integration

```typescript
// App.tsx
export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <PokemonProvider>
        <Router>
          {/* App routes */}
        </Router>
      </PokemonProvider>
    </QueryClientProvider>
  );
}

// PokemonProvider.tsx
export function PokemonProvider({ children }: PokemonProviderProps) {
  const [state, dispatch] = useReducer(pokemonReducer, initialState);

  // Load persisted data on mount
  useEffect(() => {
    const favorites = storageService.getFavorites();
    const filterState = storageService.getFilterState();

    dispatch({ type: 'LOAD_FAVORITES', payload: favorites });
    dispatch({ type: 'LOAD_FILTER_STATE', payload: filterState });
  }, []);

  // Actions implementation
  const actions = {
    setSelectedPokemon: (pokemon: PokemonDetails | null) => {
      dispatch({ type: 'SET_SELECTED_POKEMON', payload: pokemon });

      // Add to recently viewed when a Pokemon is selected
      if (pokemon) {
        dispatch({ type: 'ADD_TO_RECENTLY_VIEWED', payload: pokemon.id });
      }
    },

    // ... other actions
  };

  const value: PokemonContextType = {
    state,
    actions,
  };

  return (
    <PokemonContext.Provider value={value}>
      {children}
    </PokemonContext.Provider>
  );
}
```

## Storage Service

### Overview

The StorageService provides a unified interface for localStorage operations with error handling, cache management, and data validation.

### Key Features

```typescript
class StorageService {
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
  private readonly FAVORITES_CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

  // Core storage operations
  private getFromStorage<T>(key: string): T | null
  private setToStorage<T>(key: string, data: T): boolean
  private removeFromStorage(key: string): boolean
  private isCacheValid(timestamp: number, duration: number): boolean
}
```

### Favorites Management

```typescript
// Get favorites with cache validation
getFavorites(): number[] {
  const cached = this.getFromStorage<{
    favorites: number[];
    timestamp: number;
  }>(STORAGE_KEYS.FAVORITES);

  if (!cached) return [];

  if (!this.isCacheValid(cached.timestamp, this.FAVORITES_CACHE_DURATION)) {
    // Don't expire favorites, just update timestamp
    this.setFavorites(cached.favorites);
  }

  return cached.favorites;
}

// Add/remove favorites with immediate persistence
addToFavorites(pokemonId: number): void {
  const favorites = this.getFavorites();
  if (!favorites.includes(pokemonId)) {
    favorites.push(pokemonId);
    this.setFavorites(favorites);
  }
}

removeFromFavorites(pokemonId: number): void {
  const favorites = this.getFavorites();
  const index = favorites.indexOf(pokemonId);
  if (index > -1) {
    favorites.splice(index, 1);
    this.setFavorites(favorites);
  }
}
```

### Search History

```typescript
// Add search term to history with deduplication
addToSearchHistory(term: string): void {
  if (!term.trim()) return;

  const history = this.getSearchHistory(50);
  const filtered = history.filter(item =>
    item.toLowerCase() !== term.toLowerCase()
  );
  filtered.unshift(term.trim());

  // Keep only recent searches
  const limited = filtered.slice(0, 20);
  this.setToStorage('search_history', limited);
}
```

### Data Export/Import

```typescript
// Export user data for backup
exportUserData(): string {
  const userData = {
    favorites: this.getFavorites(),
    filterState: this.getFilterState(),
    settings: this.getSettings(),
    searchHistory: this.getSearchHistory(),
    recentlyViewed: this.getRecentlyViewed(),
    exportDate: new Date().toISOString(),
  };

  return JSON.stringify(userData, null, 2);
}

// Import user data from backup
importUserData(jsonData: string): boolean {
  try {
    const userData = JSON.parse(jsonData);

    if (userData.favorites) this.setFavorites(userData.favorites);
    if (userData.filterState) this.setFilterState(userData.filterState);
    if (userData.settings) this.setSettings(userData.settings);
    if (userData.searchHistory) this.setToStorage('search_history', userData.searchHistory);
    if (userData.recentlyViewed) this.setToStorage('recently_viewed', userData.recentlyViewed);

    return true;
  } catch (error) {
    console.error('[Storage] Error importing user data:', error);
    return false;
  }
}
```

## React Query Integration

### Query Keys Architecture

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

### Cache Invalidation Strategies

```typescript
// Context integration with React Query
const actions = {
  toggleFavorite: (pokemonId: number) => {
    dispatch({ type: 'TOGGLE_FAVORITE', payload: pokemonId });

    // Invalidate related queries to ensure fresh data
    queryClient.invalidateQueries({
      queryKey: pokemonKeys.lists()
    });
  },

  setFilters: (filters: Partial<PokemonFilterState>) => {
    dispatch({ type: 'SET_FILTERS', payload: filters });

    // Invalidate cached list when filters change
    queryClient.invalidateQueries({
      queryKey: pokemonKeys.lists()
    });
  }
};
```

### Prefetching Strategy

```typescript
// Prefetch related data for better UX
const actions = {
  setSelectedPokemon: (pokemon: PokemonDetails | null) => {
    dispatch({ type: 'SET_SELECTED_POKEMON', payload: pokemon });

    if (pokemon) {
      // Prefetch evolution chain
      queryClient.prefetchQuery({
        queryKey: ['evolution-chain', pokemon.id],
        queryFn: () => pokemonApi.getEvolutionChain(pokemon.id),
        staleTime: 30 * 60 * 1000, // 30 minutes
      });

      // Prefetch related Pokemon (evolution stages)
      if (pokemon.species?.evolution_chain?.url) {
        prefetchEvolutionChain(pokemon.species.evolution_chain.url);
      }
    }
  }
};
```

## Data Flow Patterns

### 1. Pokemon Selection Flow

```typescript
// User clicks Pokemon card
function PokemonCard({ pokemon }) {
  const { setSelectedPokemon } = usePokemon();

  const handleClick = () => {
    setSelectedPokemon(pokemon); // Updates context
    // Navigation happens via router
  };

  return <Card onClick={handleClick} />;
}

// Context updates and persists
const actions = {
  setSelectedPokemon: (pokemon: PokemonDetails | null) => {
    dispatch({ type: 'SET_SELECTED_POKEMON', payload: pokemon });

    // Add to recently viewed
    if (pokemon) {
      dispatch({ type: 'ADD_TO_RECENTLY_VIEWED', payload: pokemon.id });
      storageService.addToRecentlyViewed(pokemon.id);
    }
  }
};

// Detail page responds to context changes
function PokemonDetailPage() {
  const selectedPokemon = useSelectedPokemon();
  // Component updates when context changes
}
```

### 2. Filter Update Flow

```typescript
// User changes filter
function FilterControls() {
  const { filters, setFilters } = usePokemonFilters();

  const handleSearchChange = (value: string) => {
    setFilters({ search: value }); // Updates context
  };

  return <input onChange={handleSearchChange} />;
}

// Context persists changes and invalidates cache
const actions = {
  setFilters: (filters: Partial<PokemonFilterState>) => {
    const updatedFilter = { ...state.filter, ...filters };
    storageService.setFilterState(updatedFilter); // Persist
    dispatch({ type: 'SET_FILTERS', payload: updatedFilter }); // Update state

    // Invalidate React Query cache
    queryClient.invalidateQueries({
      queryKey: pokemonKeys.lists()
    });
  }
};

// Pokemon list refetches with new filters
function PokemonList() {
  const { filters } = usePokemonFilters();
  const { data, isLoading } = usePokemonList(0, 20); // React Query hook

  // Automatically refetches when filters change due to cache invalidation
}
```

### 3. Favorites Management Flow

```typescript
// User toggles favorite
function FavoriteButton({ pokemonId }) {
  const { isFavorite, toggleFavorite } = useFavorites();

  const handleToggle = () => {
    toggleFavorite(pokemonId); // Updates context
  };

  return (
    <button onClick={handleToggle}>
      {isFavorite(pokemonId) ? '❤️' : '🤍'}
    </button>
  );
}

// Context updates and persists
const actions = {
  toggleFavorite: (pokemonId: number) => {
    const isCurrentlyFavorite = state.favorites.includes(pokemonId);
    const newFavorites = isCurrentlyFavorite
      ? state.favorites.filter(id => id !== pokemonId)
      : [...state.favorites, pokemonId];

    // Update storage immediately
    if (isCurrentlyFavorite) {
      storageService.removeFromFavorites(pokemonId);
    } else {
      storageService.addToFavorites(pokemonId);
    }

    // Update state
    dispatch({ type: 'TOGGLE_FAVORITE', payload: pokemonId });

    // Invalidate related queries
    queryClient.invalidateQueries({
      queryKey: pokemonKeys.lists()
    });
  }
};
```

## Caching Strategy

### Multi-Layer Caching

```
┌─────────────────────────────────────────────────────────────┐
│                    Cache Layers                              │
├─────────────────┬─────────────────┬─────────────────────────┤
│   Memory Cache  │  React Query    │    Local Storage        │
│                 │                 │                         │
│ • Component     │ • Server State  │ • User Preferences      │
│ • Derived State │ • API Responses │ • Favorites             │
│ • Temporary     │ • Background    │ • Search History        │
│ • Fast Access   │   Refetch       │ • Session Persistence   │
│ • Lost on       │ • Stale Time    │ • Cross-Session         │
│   Refresh       │ • Retry Logic   │ • Backup/Restore        │
└─────────────────┴─────────────────┴─────────────────────────┘
```

### Cache Configuration

```typescript
// React Query Cache Configuration
const cacheConfig = {
  // Pokemon lists - moderate caching
  pokemonList: {
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false,
  },

  // Pokemon details - longer caching
  pokemonDetails: {
    staleTime: 15 * 60 * 1000, // 15 minutes
    cacheTime: 30 * 60 * 1000, // 30 minutes
  },

  // Types - very stable, long caching
  pokemonTypes: {
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
    cacheTime: Infinity, // Never expires
  },

  // Search - short caching for fresh results
  searchResults: {
    staleTime: 1 * 60 * 1000, // 1 minute
    cacheTime: 5 * 60 * 1000, // 5 minutes
  },
};
```

### Cache Invalidation Rules

```typescript
// Automatic invalidation patterns
const invalidationRules = {
  // When favorites change, invalidate lists
  favoritesChanged: () => {
    queryClient.invalidateQueries({ queryKey: pokemonKeys.lists() });
  },

  // When filters change, invalidate list queries
  filtersChanged: () => {
    queryClient.invalidateQueries({ queryKey: pokemonKeys.lists() });
  },

  // When viewing Pokemon, prefetch related data
  pokemonSelected: (pokemonId: number) => {
    queryClient.prefetchQuery({
      queryKey: pokemonKeys.detail(pokemonId),
      queryFn: () => pokemonApi.getPokemonDetails(pokemonId),
    });
  },
};
```

## Persistence Layer

### Data Structure

```typescript
interface StorageData {
  favorites: {
    favorites: number[];
    timestamp: number;
  };

  filterState: PokemonFilterState;

  searchHistory: string[];

  recentlyViewed: number[];

  appSettings: {
    theme: 'light' | 'dark';
    language: string;
    pageSize: number;
  };
}
```

### Storage Keys

```typescript
export const STORAGE_KEYS = {
  FAVORITES: 'pokemon_favorites',
  FILTER_STATE: 'pokemon_filter_state',
  RECENTLY_VIEWED: 'recently_viewed',
  SEARCH_HISTORY: 'search_history',
  APP_SETTINGS: 'app_settings',
} as const;
```

### Data Migration

```typescript
// Version-based data migration
class StorageService {
  private readonly STORAGE_VERSION = '1.0.0';

  private migrateData(): void {
    const currentVersion = this.getFromStorage<string>('storage_version');

    if (!currentVersion || currentVersion !== this.STORAGE_VERSION) {
      // Perform migration logic
      this.migrateFromVersion(currentVersion);
      this.setToStorage('storage_version', this.STORAGE_VERSION);
    }
  }

  private migrateFromVersion(fromVersion?: string): void {
    if (!fromVersion) {
      // First-time setup
      this.initializeDefaultData();
    } else if (fromVersion === '0.9.0') {
      // Specific migration from 0.9.0 to 1.0.0
      this.migrateFrom090();
    }
    // ... other version migrations
  }
}
```

## Error Handling

### Error Boundaries

```typescript
// Context Error Boundary
class PokemonProviderErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('PokemonProvider Error:', error, errorInfo);
    // Log to error reporting service
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-fallback">
          <h2>Something went wrong</h2>
          <button onClick={() => this.setState({ hasError: false })}>
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
```

### Storage Error Handling

```typescript
// Robust storage operations with fallbacks
class StorageService {
  private getFromStorage<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key);
      if (item === null) return null;
      return JSON.parse(item) as T;
    } catch (error) {
      console.error(`[Storage] Error reading ${key}:`, error);

      // Fallback to memory for critical data
      if (this.isCriticalKey(key)) {
        return this.getMemoryFallback<T>(key);
      }

      return null;
    }
  }

  private setToStorage<T>(key: string, data: T): boolean {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error(`[Storage] Error writing ${key}:`, error);

      // Handle quota exceeded error
      if (error.name === 'QuotaExceededError') {
        this.clearCache();
        return this.setToStorage(key, data); // Retry
      }

      return false;
    }
  }
}
```

### Network Error Handling

```typescript
// React Query error handling with user feedback
function PokemonList() {
  const { data, isLoading, error, refetch } = usePokemonList();

  if (error) {
    return (
      <ErrorDisplay
        error={error}
        onRetry={refetch}
        onReport={() => reportError(error)}
      />
    );
  }

  // ... normal rendering
}

function ErrorDisplay({ error, onRetry, onReport }) {
  return (
    <div className="error-container">
      <h3>Failed to load Pokemon data</h3>
      <p>{error.message}</p>
      <div className="error-actions">
        <button onClick={onRetry}>Try Again</button>
        <button onClick={onReport}>Report Issue</button>
      </div>
    </div>
  );
}
```

## Performance Optimizations

### 1. Memoization Strategies

```typescript
// Expensive computations memoized
const filteredPokemon = useMemo(() => {
  if (!pokemonList) return [];
  return pokemonList.filter(pokemon =>
    matchesFilters(pokemon, filters)
  );
}, [pokemonList, filters]);

// Event handlers memoized
const handleFilterChange = useCallback((newFilters: PokemonFilterState) => {
  setFilters(newFilters);
}, [setFilters]);
```

### 2. Selective Re-renders

```typescript
// Separate contexts for different state concerns
const PokemonContext = createContext<PokemonContextType>();
const FavoritesContext = createContext<FavoritesContextType>();
const FilterContext = createContext<FilterContextType>();

// Components only subscribe to what they need
function PokemonCard({ pokemon }) {
  const { isFavorite, toggleFavorite } = useFavorites(); // Only re-renders on favorites change

  return (
    <Card>
      {/* Card content */}
      <FavoriteButton
        isFavorite={isFavorite(pokemon.id)}
        onToggle={() => toggleFavorite(pokemon.id)}
      />
    </Card>
  );
}
```

### 3. Data Prefetching

```typescript
// Intelligent prefetching based on user behavior
function PokemonGrid() {
  const { data: pokemon } = usePokemonList();

  useEffect(() => {
    // Prefetch next page when user scrolls near bottom
    const handleScroll = () => {
      if (isNearBottom()) {
        queryClient.prefetchQuery({
          queryKey: pokemonKeys.list({ page: currentPage + 1 }),
          queryFn: () => pokemonApi.getPokemonList({ page: currentPage + 1 }),
        });
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentPage]);

  return <Grid>{/* Pokemon cards */}</Grid>;
}
```

### 4. Bundle Optimization

```typescript
// Lazy load heavy components
const PokemonDetail = React.lazy(() => import('./PokemonDetail'));
const PokemonEvolutionChart = React.lazy(() => import('./PokemonEvolutionChart'));

function PokemonDetailPage() {
  return (
    <div>
      <Suspense fallback={<LoadingSpinner />}>
        <PokemonDetail />
      </Suspense>
      <Suspense fallback={<LoadingSpinner />}>
        <PokemonEvolutionChart />
      </Suspense>
    </div>
  );
}
```

This state management architecture provides a robust, scalable foundation for the Pokédex application with clear separation of concerns, optimal performance, and excellent developer experience.