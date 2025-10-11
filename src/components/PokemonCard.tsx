/**
 * PokemonCard Component
 * Displays a single Pokemon in a card format with favorite functionality
 */

import type React from 'react';
import { Link } from 'react-router-dom';
import { useFavorites } from '@/contexts';
import { useExtendedPokemon } from '@/hooks';
import type { Pokemon, PokemonBasic } from '@/types';

interface PokemonCardProps {
  pokemon: Pokemon | PokemonBasic;
  showDetails?: boolean;
  className?: string;
}

export function PokemonCard({ pokemon, showDetails = true, className = '' }: PokemonCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { data: extendedPokemon, isLoading } = useExtendedPokemon(pokemon.id);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleFavorite(pokemon.id);
  };

  const getTypeColor = (typeName: string): string => {
    const colors: Record<string, string> = {
      normal: 'bg-gray-400',
      fire: 'bg-red-500',
      water: 'bg-blue-500',
      electric: 'bg-yellow-400',
      grass: 'bg-green-500',
      ice: 'bg-blue-200',
      fighting: 'bg-red-700',
      poison: 'bg-purple-500',
      ground: 'bg-yellow-600',
      flying: 'bg-indigo-300',
      psychic: 'bg-pink-500',
      bug: 'bg-green-400',
      rock: 'bg-yellow-700',
      ghost: 'bg-purple-700',
      dragon: 'bg-indigo-600',
      dark: 'bg-gray-800',
      steel: 'bg-gray-500',
      fairy: 'bg-pink-300',
    };
    return colors[typeName] || 'bg-gray-400';
  };

  const formatId = (id: number): string => {
    return `#${id.toString().padStart(3, '0')}`;
  };

  const getImageUrl = (pokemon: Pokemon | PokemonBasic): string => {
    // Try to get the image from extended Pokemon data
    if (extendedPokemon?.image) {
      return extendedPokemon.image;
    }

    // Fallback to placeholder image
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`;
  };

  if (isLoading) {
    return (
      <div className={`bg-white rounded-lg shadow-md p-4 animate-pulse ${className}`}>
        <div className="w-full h-40 bg-gray-200 rounded-lg mb-4"></div>
        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
      </div>
    );
  }

  return (
    <div
      data-testid="pokemon-card"
      className={`bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 ${className}`}
    >
      <div className="relative">
        {/* Pokemon Image */}
        <div className="w-full h-40 bg-gradient-to-br from-blue-50 to-purple-50 rounded-t-lg flex items-center justify-center">
          <img
            src={getImageUrl(pokemon)}
            alt={pokemon.name}
            className="w-32 h-32 object-contain drop-shadow-lg"
            loading="lazy"
          />
        </div>

        {/* Favorite Button */}
        <button
          type="button"
          onClick={handleFavoriteClick}
          className="absolute top-2 right-2 p-2 rounded-full bg-white shadow-md hover:shadow-lg transition-all duration-200"
          aria-label={isFavorite(pokemon.id) ? 'Remove from favorites' : 'Add to favorites'}
        >
          <svg
            className={`w-5 h-5 ${
              isFavorite(pokemon.id) ? 'text-red-500 fill-current' : 'text-gray-400'
            }`}
            viewBox="0 0 20 20"
            fill={isFavorite(pokemon.id) ? 'currentColor' : 'none'}
            stroke="currentColor"
            aria-hidden="true"
          >
            <title>{isFavorite(pokemon.id) ? 'Remove from favorites' : 'Add to favorites'}</title>
            <path
              fillRule="evenodd"
              d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        {/* Pokemon ID */}
        <div className="absolute top-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
          {formatId(pokemon.id)}
        </div>
      </div>

      <div className="p-4">
        {/* Pokemon Name */}
        <h3 className="text-xl font-bold text-gray-800 capitalize mb-2">{pokemon.name}</h3>

        {/* Pokemon Types */}
        {extendedPokemon?.types && extendedPokemon.types.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {extendedPokemon?.types?.map((type: { type: { name: string } }) => (
              <span
                key={type.type.name}
                className={`${getTypeColor(
                  type.type.name
                )} text-white px-3 py-1 rounded-full text-xs font-semibold capitalize`}
              >
                {type.type.name}
              </span>
            ))}
          </div>
        )}

        {/* Basic Stats */}
        {showDetails && extendedPokemon?.stats && (
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">HP:</span>
              <span className="font-semibold">{extendedPokemon.stats.hp}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Attack:</span>
              <span className="font-semibold">{extendedPokemon.stats.attack}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Defense:</span>
              <span className="font-semibold">{extendedPokemon.stats.defense}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Speed:</span>
              <span className="font-semibold">{extendedPokemon.stats.speed}</span>
            </div>
          </div>
        )}

        {/* View Details Button */}
        {showDetails && (
          <Link
            to={`/pokemon/${pokemon.id}`}
            className="mt-4 block w-full bg-blue-500 text-white text-center py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors duration-200 font-medium"
          >
            View Details
          </Link>
        )}
      </div>
    </div>
  );
}

export default PokemonCard;
