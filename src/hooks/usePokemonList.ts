/**
 * Custom hook for fetching and managing Pokemon list data
 * Combines React Query with local storage caching
 */

import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { usePokemonFilters } from '@/contexts';
import { pokemonApi } from '@/services';
import type {
  ExtendedPokemon,
  PaginatedResponse,
  PokemonBasic,
  Pokemon,
  PokemonError,
  PokemonFilterState,
} from '@/types';

// Query keys for React Query
export const pokemonKeys = {
  all: ['pokemon'] as const,
  lists: () => [...pokemonKeys.all, 'list'] as const,
  list: (filters: PokemonFilterState) => [...pokemonKeys.lists(), filters] as const,
  details: () => [...pokemonKeys.all, 'details'] as const,
  detail: (id: number) => [...pokemonKeys.details(), id] as const,
  search: (query: string) => [...pokemonKeys.all, 'search', query] as const,
  byType: (type: string) => [...pokemonKeys.all, 'type', type] as const,
};

/**
 * Hook for fetching paginated Pokemon list with filtering
 */
export function usePokemonList(page: number = 0, limit: number = 20) {
  const { filters } = usePokemonFilters();

  return useQuery({
    queryKey: [...pokemonKeys.list(filters), page],
    queryFn: async () => {
      let allPokemon: PokemonBasic[] = [];
      let totalCount = 0;

      // If searching, get all results first
      if (filters.search) {
        const searchResults = await pokemonApi.searchPokemon(filters.search, 1000);
        allPokemon = searchResults;
        totalCount = searchResults.length;
      } else {
        // Get all Pokemon to apply filtering properly
        // We need to fetch all Pokemon to properly filter and paginate
        const allDataResponse = await pokemonApi.getPokemonList({ page: 0, limit: 1000 });
        allPokemon = allDataResponse.data;
        totalCount = allDataResponse.total;
      }

      // Apply type filtering if specified
      let filteredData = allPokemon;
      if (filters.type) {
        const typePokemon = await pokemonApi.getPokemonByType(filters.type);
        const typePokemonIds = typePokemon.map((p) => p.id);
        filteredData = allPokemon.filter((pokemon) => typePokemonIds.includes(pokemon.id));
      }

      // Apply sorting
      filteredData = sortPokemon(filteredData, filters.sortBy, filters.sortOrder);

      // Apply pagination to the filtered results
      const startIndex = page * limit;
      const endIndex = startIndex + limit;
      const paginatedData = filteredData.slice(startIndex, endIndex);

      return {
        data: paginatedData,
        total: filteredData.length,
        page,
        limit,
        hasNext: endIndex < filteredData.length,
        hasPrev: page > 0,
      };
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    placeholderData: (previousData) => previousData,
    retry: (failureCount, error: PokemonError) => {
      // Don't retry on 404 errors
      if (error?.code === 'ERR_BAD_REQUEST') return false;
      return failureCount < 3;
    },
  });
}

/**
 * Hook for infinite scroll Pokemon list
 */
export function useInfinitePokemonList(limit: number = 20) {
  const { filters } = usePokemonFilters();

  return useInfiniteQuery({
    queryKey: [...pokemonKeys.list(filters), 'infinite'],
    queryFn: async ({ pageParam = 0 }) => {
      let allPokemon: PokemonBasic[] = [];
      let totalCount = 0;

      if (filters.search) {
        // For search, get all results at once
        const searchResults = await pokemonApi.searchPokemon(filters.search, 1000);
        allPokemon = searchResults;
        totalCount = searchResults.length;
      } else {
        // Get all Pokemon to apply filtering properly
        const allDataResponse = await pokemonApi.getPokemonList({ page: 0, limit: 1000 });
        allPokemon = allDataResponse.data;
        totalCount = allDataResponse.total;
      }

      // Apply filtering and sorting
      let filteredData = allPokemon;

      if (filters.type) {
        const typePokemon = await pokemonApi.getPokemonByType(filters.type);
        const typePokemonIds = typePokemon.map((p) => p.id);
        filteredData = allPokemon.filter((pokemon) => typePokemonIds.includes(pokemon.id));
      }

      filteredData = sortPokemon(filteredData, filters.sortBy, filters.sortOrder);

      // Apply pagination to the filtered results
      const startIndex = (pageParam as number) * limit;
      const endIndex = startIndex + limit;
      const paginatedData = filteredData.slice(startIndex, endIndex);

      return {
        data: paginatedData,
        total: filteredData.length,
        page: pageParam as number,
        limit,
        hasNext: endIndex < filteredData.length,
        hasPrev: pageParam > 0,
      };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage: PaginatedResponse<PokemonBasic>) => {
      return lastPage?.hasNext ? lastPage.page + 1 : undefined;
    },
    getPreviousPageParam: (firstPage: PaginatedResponse<PokemonBasic>) => {
      return firstPage?.hasPrev ? firstPage.page - 1 : undefined;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });
}

/**
 * Hook for searching Pokemon with debouncing
 */
export function usePokemonSearch(query: string, enabled: boolean = true) {
  return useQuery({
    queryKey: pokemonKeys.search(query),
    queryFn: () => pokemonApi.searchPokemon(query, 10),
    enabled: enabled && query.length > 0,
    staleTime: 1 * 60 * 1000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook for getting Pokemon by type
 */
export function usePokemonByType(type: string, enabled: boolean = true) {
  return useQuery({
    queryKey: pokemonKeys.byType(type),
    queryFn: () => pokemonApi.getPokemonByType(type),
    enabled: enabled && type.length > 0,
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
}

/**
 * Hook for getting Pokemon types for filtering
 */
export function usePokemonTypes() {
  return useQuery({
    queryKey: ['pokemon-types'],
    queryFn: async () => {
      const response = await fetch('https://pokeapi.co/api/v2/type');
      const data = await response.json();
      // Filter out special types and return only battle types
      return data.results
        .filter((type: { name: string }) => !['unknown', 'shadow', 'stellar'].includes(type.name))
        .map((type: { name: string }) => type.name);
    },
    staleTime: 24 * 60 * 60 * 1000, // 24 hours - types rarely change
    gcTime: Infinity,
  });
}

/**
 * Sort Pokemon based on criteria
 */
function sortPokemon(
  pokemon: PokemonBasic[],
  sortBy: 'id' | 'name' | 'weight' | 'height',
  sortOrder: 'asc' | 'desc'
): PokemonBasic[] {
  const sorted = [...pokemon].sort((a, b) => {
    let comparison = 0;

    switch (sortBy) {
      case 'id':
        comparison = a.id - b.id;
        break;
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
      case 'weight':
      case 'height':
        // For weight and height, we need to fetch details to compare
        // This is a simplified version - in production, you'd want to optimize this
        comparison = a.id - b.id; // Fallback to ID sorting
        break;
    }

    return sortOrder === 'desc' ? -comparison : comparison;
  });

  return sorted;
}

/**
 * Hook for getting extended Pokemon information
 */
export function useExtendedPokemon(pokemonId: number | string) {
  return useQuery({
    queryKey: pokemonKeys.detail(Number(pokemonId)),
    queryFn: async () => {
      const details = await pokemonApi.getPokemonDetails(pokemonId);

      // Convert to extended format for UI
      const extendedPokemon: ExtendedPokemon = {
        id: details.id,
        name: details.name,
        image:
          details.sprites.other?.['official-artwork']?.front_default ||
          details.sprites.front_default ||
          '',
        stats: {
          hp: details.stats.find((stat) => stat.stat.name === 'hp')?.base_stat || 0,
          attack: details.stats.find((stat) => stat.stat.name === 'attack')?.base_stat || 0,
          defense: details.stats.find((stat) => stat.stat.name === 'defense')?.base_stat || 0,
          specialAttack:
            details.stats.find((stat) => stat.stat.name === 'special-attack')?.base_stat || 0,
          specialDefense:
            details.stats.find((stat) => stat.stat.name === 'special-defense')?.base_stat || 0,
          speed: details.stats.find((stat) => stat.stat.name === 'speed')?.base_stat || 0,
        },
        abilities: details.abilities,
        description: '', // Would need to fetch from species endpoint
        types: details.types,
      };

      return extendedPokemon;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 15 * 60 * 1000, // 15 minutes
  });
}
