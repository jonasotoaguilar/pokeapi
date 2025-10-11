/**
 * Pokemon Context for global state management
 * Provides shared state and actions across the application
 */

import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import { storageService } from '@/services';
import type { PokemonDetails, PokemonFilterState, PokemonState } from '@/types';

// Action types
type PokemonAction =
  | { type: 'SET_SELECTED_POKEMON'; payload: PokemonDetails | null }
  | { type: 'TOGGLE_FAVORITE'; payload: number }
  | { type: 'SET_FILTERS'; payload: Partial<PokemonFilterState> }
  | { type: 'RESET_FILTERS' }
  | { type: 'LOAD_FAVORITES'; payload: number[] }
  | { type: 'LOAD_FILTER_STATE'; payload: PokemonFilterState | null }
  | { type: 'ADD_TO_RECENTLY_VIEWED'; payload: number };

// Initial state
const initialState: PokemonState = {
  selectedPokemon: null,
  favorites: [],
  filter: {
    type: '',
    search: '',
    sortBy: 'id',
    sortOrder: 'asc',
  },
};

// Reducer function
function pokemonReducer(state: PokemonState, action: PokemonAction): PokemonState {
  switch (action.type) {
    case 'SET_SELECTED_POKEMON':
      return {
        ...state,
        selectedPokemon: action.payload,
      };

    case 'TOGGLE_FAVORITE': {
      const isCurrentlyFavorite = state.favorites.includes(action.payload);
      let newFavorites: number[];

      if (isCurrentlyFavorite) {
        newFavorites = state.favorites.filter((id) => id !== action.payload);
        storageService.removeFromFavorites(action.payload);
      } else {
        newFavorites = [...state.favorites, action.payload];
        storageService.addToFavorites(action.payload);
      }

      return {
        ...state,
        favorites: newFavorites,
      };
    }

    case 'SET_FILTERS': {
      const updatedFilter = { ...state.filter, ...action.payload };
      storageService.setFilterState(updatedFilter);
      return {
        ...state,
        filter: updatedFilter,
      };
    }

    case 'RESET_FILTERS': {
      const resetFilter = {
        type: '',
        search: '',
        sortBy: 'id' as const,
        sortOrder: 'asc' as const,
      };
      storageService.setFilterState(resetFilter);
      return {
        ...state,
        filter: resetFilter,
      };
    }

    case 'LOAD_FAVORITES':
      return {
        ...state,
        favorites: action.payload,
      };

    case 'LOAD_FILTER_STATE':
      return {
        ...state,
        filter: action.payload || initialState.filter,
      };

    case 'ADD_TO_RECENTLY_VIEWED':
      storageService.addToRecentlyViewed(action.payload);
      return state;

    default:
      return state;
  }
}

// Context interface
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

// Create context
const PokemonContext = createContext<PokemonContextType | undefined>(undefined);

// Provider component
interface PokemonProviderProps {
  children: ReactNode;
}

export function PokemonProvider({ children }: PokemonProviderProps) {
  const [state, dispatch] = useReducer(pokemonReducer, initialState);

  // Load data from localStorage on mount
  useEffect(() => {
    const favorites = storageService.getFavorites();
    const filterState = storageService.getFilterState();

    dispatch({ type: 'LOAD_FAVORITES', payload: favorites });
    dispatch({ type: 'LOAD_FILTER_STATE', payload: filterState });
  }, []);

  // Actions
  const setSelectedPokemon = useCallback((pokemon: PokemonDetails | null) => {
    dispatch({ type: 'SET_SELECTED_POKEMON', payload: pokemon });

    // Add to recently viewed when a Pokemon is selected
    if (pokemon) {
      dispatch({ type: 'ADD_TO_RECENTLY_VIEWED', payload: pokemon.id });
    }
  }, []);

  const toggleFavorite = useCallback((pokemonId: number) => {
    dispatch({ type: 'TOGGLE_FAVORITE', payload: pokemonId });
  }, []);

  const setFilters = useCallback((filters: Partial<PokemonFilterState>) => {
    dispatch({ type: 'SET_FILTERS', payload: filters });
  }, []);

  const resetFilters = useCallback(() => {
    dispatch({ type: 'RESET_FILTERS' });
  }, []);

  const isFavorite = useCallback((pokemonId: number) => {
    return state.favorites.includes(pokemonId);
  }, [state.favorites]);

  const addToRecentlyViewed = useCallback((pokemonId: number) => {
    dispatch({ type: 'ADD_TO_RECENTLY_VIEWED', payload: pokemonId });
  }, []);

  const actions = useMemo(() => ({
    setSelectedPokemon,
    toggleFavorite,
    setFilters,
    resetFilters,
    isFavorite,
    addToRecentlyViewed,
  }), [setSelectedPokemon, toggleFavorite, setFilters, resetFilters, isFavorite, addToRecentlyViewed]);

  const value: PokemonContextType = useMemo(() => ({
    state,
    actions,
  }), [state, actions]);

  return <PokemonContext.Provider value={value}>{children}</PokemonContext.Provider>;
}

// Hook to use the context
export function usePokemon() {
  const context = useContext(PokemonContext);
  if (context === undefined) {
    throw new Error('usePokemon must be used within a PokemonProvider');
  }
  return context;
}

// Selectors for specific state slices
export function useSelectedPokemon() {
  const { state } = usePokemon();
  return state.selectedPokemon;
}

export function useFavorites() {
  const { state, actions } = usePokemon();
  return {
    favorites: state.favorites,
    toggleFavorite: actions.toggleFavorite,
    isFavorite: actions.isFavorite,
    favoriteCount: state.favorites.length,
  };
}

export function usePokemonFilters() {
  const { state, actions } = usePokemon();
  return {
    filters: state.filter,
    setFilters: actions.setFilters,
    resetFilters: actions.resetFilters,
  };
}

export function useRecentlyViewed() {
  const { actions } = usePokemon();
  return {
    addToRecentlyViewed: actions.addToRecentlyViewed,
    getRecentlyViewed: () => storageService.getRecentlyViewed(),
  };
}
