/**
 * PokemonDetail Component
 * Displays detailed information about a specific Pokemon
 */

import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useFavorites, usePokemon, useRecentlyViewed } from '@/contexts';
import { useDebounce, useExtendedPokemon } from '@/hooks';
import type { PokemonDetails } from '@/types';

export function PokemonDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: pokemon, isLoading, error } = useExtendedPokemon(id || '');
  const { isFavorite, toggleFavorite } = useFavorites();
  const { actions } = usePokemon();
  const { addToRecentlyViewed } = useRecentlyViewed();

  // Debounce the selection update
  const debouncedPokemonId = useDebounce(pokemon?.id, 300);

  React.useEffect(() => {
    if (debouncedPokemonId && pokemon) {
      // Convert ExtendedPokemon to PokemonDetails before setting
      const pokemonDetails: PokemonDetails = {
        ...pokemon,
        order: 0,
        is_default: true,
        location_area_encounters: "",
        base_experience: pokemon.base_experience || 0,
        height: pokemon.height || 0,
        weight: pokemon.weight || 0,
        sprites: {
          front_default: pokemon.image,
        },
        forms: [],
        game_indices: [],
        held_items: [],
        moves: [],
        past_types: [],
        species: {
          name: pokemon.name,
          url: "",
        },
        // Normalize abilities to always be PokemonAbility[]
        abilities: pokemon.abilities.map((ability, index) => {
          if (typeof ability === 'string') {
            return {
              is_hidden: false,
              slot: index,
              ability: {
                name: ability,
                url: '',
              },
            };
          }
          return ability;
        }),
        // Convert stats object to PokemonStat array
        stats: [
          {
            base_stat: pokemon.stats.hp,
            effort: 0,
            stat: {
              name: 'hp',
              url: '',
            },
          },
          {
            base_stat: pokemon.stats.attack,
            effort: 0,
            stat: {
              name: 'attack',
              url: '',
            },
          },
          {
            base_stat: pokemon.stats.defense,
            effort: 0,
            stat: {
              name: 'defense',
              url: '',
            },
          },
          {
            base_stat: pokemon.stats.specialAttack,
            effort: 0,
            stat: {
              name: 'special-attack',
              url: '',
            },
          },
          {
            base_stat: pokemon.stats.specialDefense,
            effort: 0,
            stat: {
              name: 'special-defense',
              url: '',
            },
          },
          {
            base_stat: pokemon.stats.speed,
            effort: 0,
            stat: {
              name: 'speed',
              url: '',
            },
          },
        ],
      };
      actions.setSelectedPokemon(pokemonDetails);
    }
  }, [debouncedPokemonId, pokemon, actions.setSelectedPokemon]);

  React.useEffect(() => {
    if (pokemon) {
      addToRecentlyViewed(pokemon.id);
    }
  }, [pokemon, addToRecentlyViewed]);

  const handleFavoriteClick = () => {
    if (pokemon) {
      toggleFavorite(pokemon.id);
    }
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

  const getStatColor = (value: number): string => {
    if (value >= 120) return 'bg-green-500';
    if (value >= 90) return 'bg-green-400';
    if (value >= 60) return 'bg-yellow-400';
    return 'bg-red-400';
  };

  const formatStatName = (statName: string): string => {
    const names: Record<string, string> = {
      hp: 'HP',
      attack: 'Attack',
      defense: 'Defense',
      'special-attack': 'Sp. Atk',
      'special-defense': 'Sp. Def',
      speed: 'Speed',
    };
    return names[statName] || statName;
  };

  const formatWeight = (weight: number): string => {
    return `${(weight / 10).toFixed(1)} kg`;
  };

  const formatHeight = (height: number): string => {
    return `${(height / 10).toFixed(1)} m`;
  };

  const formatId = (id: number): string => {
    return `#${id.toString().padStart(3, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="w-full h-80 bg-gray-200 rounded-lg"></div>
              <div className="space-y-4">
                <div className="h-8 bg-gray-200 rounded w-1/3"></div>
                <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                <div className="h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !pokemon) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <div className="text-red-500 mb-4">
            <svg
              className="w-16 h-16 mx-auto"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-label="Error icon"
            >
              <title>Error</title>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Pokemon not found</h3>
          <p className="text-gray-600 mb-4">The Pokemon you're looking for doesn't exist.</p>
          <Link
            to="/"
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
          >
            Back to Pokedex
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <Link
                to="/"
                className="inline-flex items-center text-white hover:text-gray-200 transition-colors mb-4"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-label="Back arrow">
                  <title>Back to Pokedex</title>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
                Back to Pokedex
              </Link>
              <div className="flex items-center space-x-4">
                <h1 className="text-4xl font-bold capitalize">{pokemon.name}</h1>
                <span className="text-2xl font-mono">{formatId(pokemon.id)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleFavoriteClick}
              className="p-3 bg-white bg-opacity-20 rounded-full hover:bg-opacity-30 transition-all duration-200"
              aria-label={isFavorite(pokemon.id) ? 'Remove from favorites' : 'Add to favorites'}
            >
              <svg
                className={`w-6 h-6 ${
                  isFavorite(pokemon.id) ? 'text-red-500 fill-current' : 'text-white'
                }`}
                viewBox="0 0 20 20"
                fill={isFavorite(pokemon.id) ? 'currentColor' : 'none'}
                stroke="currentColor"
                aria-label={isFavorite(pokemon.id) ? 'Favorite' : 'Not favorite'}
              >
                <title>{isFavorite(pokemon.id) ? 'Favorite' : 'Not favorite'}</title>
                <path
                  fillRule="evenodd"
                  d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>

          {/* Types */}
          <div className="flex flex-wrap gap-2">
            {pokemon?.types?.map((type: any, index: number) => (
              <span
                key={`${type.type?.name || type}-${index}`}
                className={`${getTypeColor(
                  type.type.name
                )} text-white px-4 py-2 rounded-full font-semibold capitalize`}
              >
                {type.type.name}
              </span>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8">
          {/* Left Column - Image and Basic Info */}
          <div className="space-y-6">
            {/* Pokemon Image */}
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-8 flex items-center justify-center">
              <img
                src={pokemon.image}
                alt={pokemon.name}
                className="w-64 h-64 object-contain drop-shadow-2xl"
              />
            </div>

            {/* Basic Info */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Basic Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-lg">
                  <div className="text-sm text-gray-600">Height</div>
                  <div className="text-xl font-semibold">{formatHeight(pokemon.height || 0)}</div>
                </div>
                <div className="bg-white p-4 rounded-lg">
                  <div className="text-sm text-gray-600">Weight</div>
                  <div className="text-xl font-semibold">{formatWeight(pokemon.weight || 0)}</div>
                </div>
                <div className="bg-white p-4 rounded-lg">
                  <div className="text-sm text-gray-600">Base Experience</div>
                  <div className="text-xl font-semibold">{pokemon.base_experience || 0}</div>
                </div>
                <div className="bg-white p-4 rounded-lg">
                  <div className="text-sm text-gray-600">Abilities</div>
                  <div className="text-sm">
                    {pokemon?.abilities?.slice(0, 2).map((ability: any, index: number) => (
                      <span key={`ability-${typeof ability === 'string' ? ability : ability.ability?.name || ability}-${index}`} className="capitalize block">
                        {typeof ability === 'string'
                          ? ability.replace('-', ' ')
                          : ability.ability?.name || ability}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Stats */}
          <div className="space-y-6">
            {/* Base Stats */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Base Stats</h2>
              <div className="space-y-4">
                {pokemon?.stats &&
                  Object.entries(pokemon.stats).map(([statName, value]: [string, any]) => (
                    <div key={statName} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-600">
                          {formatStatName(statName)}
                        </span>
                        <span className="text-sm font-semibold text-gray-800">{value}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className={`${getStatColor(
                            Number(value)
                          )} h-3 rounded-full transition-all duration-500`}
                          style={{ width: `${Math.min(100, (Number(value) / 255) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-600">Total</span>
                  <span className="text-lg font-bold text-gray-800">
                    {pokemon?.stats
                      ? Object.values(pokemon.stats).reduce(
                          (sum: number, value: any) => sum + Number(value),
                          0
                        )
                      : 0}
                  </span>
                </div>
              </div>
            </div>

            {/* Abilities */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Abilities</h2>
              <div className="space-y-2">
                {pokemon?.abilities?.map((ability: any, index: number) => (
                  <div key={`ability-detail-${typeof ability === 'string' ? ability : ability.ability?.name || ability}-${index}`} className="bg-white p-3 rounded-lg">
                    <span className="font-medium capitalize">
                      {typeof ability === 'string'
                        ? ability.replace('-', ' ')
                        : ability.ability?.name || ability}
                    </span>
                    {typeof ability !== 'string' && ability.is_hidden && (
                      <span className="ml-2 text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-full">
                        Hidden
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-between items-center">
              {pokemon.id > 1 && (
                <Link
                  to={`/pokemon/${pokemon.id - 1}`}
                  className="flex items-center text-blue-500 hover:text-blue-600 transition-colors"
                >
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-label="Previous Pokemon"
                  >
                    <title>Previous Pokemon</title>
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                  Previous
                </Link>
              )}
              {pokemon.id < 1010 && (
                <Link
                  to={`/pokemon/${pokemon.id + 1}`}
                  className="flex items-center text-blue-500 hover:text-blue-600 transition-colors ml-auto"
                >
                  Next
                  <svg
                    className="w-5 h-5 ml-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-label="Next Pokemon"
                  >
                    <title>Next Pokemon</title>
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PokemonDetail;
