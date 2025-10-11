/**
 * FavoritesPage Component
 * Displays user's favorite Pokemon collection
 */

import { Link } from 'react-router-dom';
import PokemonCard from '@/components/PokemonCard';
import { useFavorites } from '@/contexts';
import { usePokemonList } from '@/hooks';
import type { PokemonBasic } from '@/types';

export default function FavoritesPage() {
  const { favorites, favoriteCount } = useFavorites();

  // Fetch Pokemon details for favorites
  // XXX: const favoriteIds = favorites.join(',');
  const { data: favoritePokemon, isLoading, error } = usePokemonList(0, favoriteCount || 1);

  if (favoriteCount === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-gray-400 mb-6">
          <svg
            className="w-24 h-24 mx-auto"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <title>Empty heart icon - no favorites yet</title>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">No favorites yet</h2>
        <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto">
          Start exploring and add your favorite Pokémon to build your personal collection!
        </p>
        <Link
          to="/"
          className="inline-flex items-center bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors font-medium"
        >
          <svg
            className="w-5 h-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <title>Search icon</title>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          Explore Pokémon
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="py-16">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-8"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {Array.from({ length: favoriteCount }).map((_, index) => (
              <div key={`favorite-skeleton-${Date.now()}-${index}`} className="bg-white rounded-lg shadow-md p-4">
                <div className="w-full h-40 bg-gray-200 rounded-lg mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <div className="text-red-500 mb-4">
          <svg
            className="w-16 h-16 mx-auto"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <title>Error warning icon</title>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">Error loading favorites</h3>
        <p className="text-gray-600 mb-4">
          Unable to load your favorite Pokemon. Please try again later.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  // Filter the fetched Pokemon to only show favorites
  const filteredFavorites =
    favoritePokemon?.data.filter((pokemon: PokemonBasic) => favorites.includes(pokemon.id)) || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">My Favorite Pokémon</h1>
        <p className="text-xl text-gray-600">
          Your personal collection of {favoriteCount} favorite Pokémon
        </p>
      </div>

      {/* Favorites Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {filteredFavorites.map((pokemon) => (
          <PokemonCard
            key={pokemon.id}
            pokemon={pokemon}
            className="transform hover:scale-105 transition-transform duration-200"
          />
        ))}
      </div>

      {/* Action Buttons */}
      <div className="text-center pt-8">
        <Link
          to="/"
          className="inline-flex items-center bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors font-medium"
        >
          <svg
            className="w-5 h-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <title>Search icon</title>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          Discover More Pokémon
        </Link>
      </div>
    </div>
  );
}
