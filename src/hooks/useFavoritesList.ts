/**
 * Custom hook for fetching and managing favorite Pokemon with pagination
 * Combines favorites data with paginated display
 */

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useFavorites } from '@/contexts';
import { pokemonApi } from '@/services';
import type { PokemonBasic, PaginatedResponse } from '@/types';

/**
 * Hook for getting paginated favorites
 */
export function useFavoritesList(page: number = 0, limit: number = 20) {
  const { favorites } = useFavorites();
  
  // Fetch all Pokemon directly from API without filters
  const { data: allPokemonData, isLoading, error } = useQuery({
    queryKey: ['all-pokemon-for-favorites'],
    queryFn: () => pokemonApi.getPokemonList({ page: 0, limit: 1000 }),
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
  
  // Filter and paginate favorites
  const result = useMemo(() => {
    if (!allPokemonData || !favorites.length) {
      return {
        data: [],
        total: 0,
        page,
        limit,
        hasNext: false,
        hasPrev: false,
      };
    }
    
    // Filter only favorite Pokemon
    const favoritePokemon = allPokemonData.data.filter((pokemon: PokemonBasic) => 
      favorites.includes(pokemon.id)
    );
    
    // Sort by ID for consistent ordering
    favoritePokemon.sort((a, b) => a.id - b.id);
    
    // Apply pagination
    const startIndex = page * limit;
    const endIndex = startIndex + limit;
    const paginatedData = favoritePokemon.slice(startIndex, endIndex);
    
    return {
      data: paginatedData,
      total: favoritePokemon.length,
      page,
      limit,
      hasNext: endIndex < favoritePokemon.length,
      hasPrev: page > 0,
    } as PaginatedResponse<PokemonBasic>;
  }, [allPokemonData, favorites, page, limit]);
  
  return {
    data: result,
    isLoading,
    error,
  };
}