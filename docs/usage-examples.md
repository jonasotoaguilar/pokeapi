# Usage Examples and Integration Guides

This document provides practical examples and guides for using the Pokédex application components, hooks, and APIs in various scenarios.

## Table of Contents

- [Quick Start](#quick-start)
- [Basic Usage Examples](#basic-usage-examples)
- [Advanced Integration](#advanced-integration)
- [Custom Component Development](#custom-component-development)
- [API Integration Examples](#api-integration-examples)
- [State Management Patterns](#state-management-patterns)
- [Performance Optimization](#performance-optimization)
- [Testing Examples](#testing-examples)
- [Deployment Guides](#deployment-guides)

## Quick Start

### Installation and Setup

```bash
# Clone the repository
git clone https://github.com/your-org/pokemon-api.git
cd pokemon-api

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Basic Component Usage

```typescript
import React from 'react';
import { PokemonCard, PokemonList } from '@/components';

function MyApp() {
  return (
    <div>
      {/* Pokemon list with filtering */}
      <PokemonList limit={20} />

      {/* Individual Pokemon card */}
      <PokemonCard pokemon={{ id: 25, name: 'pikachu' }} />
    </div>
  );
}
```

### Hook Usage

```typescript
import React from 'react';
import { usePokemonList, useFavorites } from '@/hooks';

function PokemonExplorer() {
  const { data: pokemon, isLoading } = usePokemonList();
  const { favorites, toggleFavorite } = useFavorites();

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      {pokemon?.data.map(p => (
        <div key={p.id}>
          <span>{p.name}</span>
          <button onClick={() => toggleFavorite(p.id)}>
            {favorites.includes(p.id) ? '❤️' : '🤍'}
          </button>
        </div>
      ))}
    </div>
  );
}
```

## Basic Usage Examples

### 1. Creating a Simple Pokemon Browser

```typescript
/**
 * SimplePokemonBrowser.tsx
 * Basic example of Pokemon browsing with search and favorites
 */

import React, { useState } from 'react';
import { PokemonList } from '@/components';
import { usePokemonSearch } from '@/hooks';

export default function SimplePokemonBrowser() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);

  const { data: searchResults, isLoading: isSearching } = usePokemonSearch(
    searchQuery,
    searchQuery.length > 0
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    setShowSearchResults(value.length > 0);
  };

  return (
    <div className="pokemon-browser">
      {/* Search Header */}
      <div className="search-header">
        <h1>Pokémon Browser</h1>
        <div className="search-box">
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search Pokémon..."
            className="search-input"
          />
          {isSearching && <span className="searching">Searching...</span>}
        </div>
      </div>

      {/* Content Area */}
      <div className="content">
        {showSearchResults ? (
          <div className="search-results">
            <h2>Search Results for "{searchQuery}"</h2>
            {searchResults && searchResults.length > 0 ? (
              <div className="pokemon-grid">
                {searchResults.map(pokemon => (
                  <PokemonCard
                    key={pokemon.id}
                    pokemon={pokemon}
                    className="search-result-card"
                  />
                ))}
              </div>
            ) : (
              <p>No Pokémon found matching "{searchQuery}"</p>
            )}
          </div>
        ) : (
          <div className="all-pokemon">
            <h2>All Pokémon</h2>
            <PokemonList limit={24} />
          </div>
        )}
      </div>
    </div>
  );
}
```

### 2. Favorite Pokemon Collection

```typescript
/**
 * FavoritePokemonCollection.tsx
 * Display and manage user's favorite Pokemon
 */

import React from 'react';
import { useFavorites } from '@/hooks';
import { PokemonCard } from '@/components';

export default function FavoritePokemonCollection() {
  const { favorites, toggleFavorite, favoriteCount } = useFavorites();

  // Fetch details for favorite Pokemon
  const { data: favoritePokemon } = useQuery({
    queryKey: ['favorite-pokemon', favorites],
    queryFn: async () => {
      if (favorites.length === 0) return [];
      const promises = favorites.map(id =>
        pokemonApi.getPokemonDetails(id)
      );
      return await Promise.all(promises);
    },
    enabled: favorites.length > 0,
  });

  if (favoriteCount === 0) {
    return (
      <div className="empty-favorites">
        <h2>No Favorites Yet</h2>
        <p>Start adding Pokémon to your favorites to see them here!</p>
        <Link to="/" className="browse-button">
          Browse Pokémon
        </Link>
      </div>
    );
  }

  return (
    <div className="favorites-collection">
      <div className="favorites-header">
        <h2>My Favorite Pokémon ({favoriteCount})</h2>
      </div>

      <div className="favorites-grid">
        {favoritePokemon?.map(pokemon => (
          <div key={pokemon.id} className="favorite-card-container">
            <PokemonCard
              pokemon={pokemon}
              showDetails={true}
              className="favorite-card"
            />
            <button
              onClick={() => toggleFavorite(pokemon.id)}
              className="remove-favorite"
              aria-label={`Remove ${pokemon.name} from favorites`}
            >
              Remove from Favorites
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
```

### 3. Pokemon Type Filter

```typescript
/**
 * PokemonTypeFilter.tsx
 * Filter Pokemon by type with visual type indicators
 */

import React from 'react';
import { usePokemonTypes, usePokemonByType } from '@/hooks';

interface PokemonTypeFilterProps {
  onTypeSelect?: (type: string) => void;
  selectedType?: string;
}

export default function PokemonTypeFilter({
  onTypeSelect,
  selectedType
}: PokemonTypeFilterProps) {
  const { data: types, isLoading } = usePokemonTypes();

  const getTypeColor = (type: string): string => {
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
    return colors[type] || 'bg-gray-400';
  };

  if (isLoading) {
    return <div>Loading types...</div>;
  }

  return (
    <div className="pokemon-type-filter">
      <h3>Filter by Type</h3>
      <div className="type-grid">
        <button
          onClick={() => onTypeSelect?.('')}
          className={`type-button ${!selectedType ? 'active' : ''}`}
        >
          All Types
        </button>
        {types?.map(type => (
          <button
            key={type}
            onClick={() => onTypeSelect?.(type)}
            className={`type-button ${selectedType === type ? 'active' : ''}`}
          >
            <span className={`type-indicator ${getTypeColor(type)}`}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
```

## Advanced Integration

### 1. Custom Pokemon Data Provider

```typescript
/**
 * CustomPokemonProvider.tsx
 * Extended provider with additional functionality
 */

import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { PokemonProvider, usePokemon as useBasePokemon } from '@/contexts';
import { storageService } from '@/services';

interface CustomPokemonState {
  // Base state from original provider
  baseState: PokemonState;

  // Custom additions
  customTeams: PokemonTeam[];
  selectedTeam: string | null;
  comparisonList: number[];
  shareableLinks: ShareableLink[];
}

interface PokemonTeam {
  id: string;
  name: string;
  pokemon: number[];
  created: Date;
  modified: Date;
}

interface ShareableLink {
  id: string;
  type: 'team' | 'pokemon' | 'comparison';
  data: any;
  created: Date;
  expires: Date;
}

type CustomPokemonAction =
  | { type: 'CREATE_TEAM'; payload: Omit<PokemonTeam, 'id' | 'created' | 'modified'> }
  | { type: 'DELETE_TEAM'; payload: string }
  | { type: 'SELECT_TEAM'; payload: string | null }
  | { type: 'ADD_TO_COMPARISON'; payload: number }
  | { type: 'REMOVE_FROM_COMPARISON'; payload: number }
  | { type: 'CREATE_SHAREABLE_LINK'; payload: ShareableLink };

const CustomPokemonContext = createContext<CustomPokemonContextType | undefined>(undefined);

export function CustomPokemonProvider({ children }: { children: React.ReactNode }) {
  const basePokemon = useBasePokemon();

  const [customState, customDispatch] = useReducer(customPokemonReducer, {
    baseState: basePokemon.state,
    customTeams: [],
    selectedTeam: null,
    comparisonList: [],
    shareableLinks: [],
  });

  // Load custom data from storage
  useEffect(() => {
    const customData = storageService.getCustomData();
    if (customData) {
      customDispatch({ type: 'LOAD_CUSTOM_DATA', payload: customData });
    }
  }, []);

  const customActions = {
    // Team management
    createTeam: (name: string, pokemonIds: number[]) => {
      const team: Omit<PokemonTeam, 'id' | 'created' | 'modified'> = {
        name,
        pokemon: pokemonIds,
      };
      customDispatch({ type: 'CREATE_TEAM', payload: team });
    },

    deleteTeam: (teamId: string) => {
      customDispatch({ type: 'DELETE_TEAM', payload: teamId });
    },

    selectTeam: (teamId: string | null) => {
      customDispatch({ type: 'SELECT_TEAM', payload: teamId });
    },

    // Comparison features
    addToComparison: (pokemonId: number) => {
      customDispatch({ type: 'ADD_TO_COMPARISON', payload: pokemonId });
    },

    removeFromComparison: (pokemonId: number) => {
      customDispatch({ type: 'REMOVE_FROM_COMPARISON', payload: pokemonId });
    },

    // Sharing features
    createShareableLink: (type: 'team' | 'pokemon' | 'comparison', data: any) => {
      const link: ShareableLink = {
        id: generateId(),
        type,
        data,
        created: new Date(),
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      };
      customDispatch({ type: 'CREATE_SHAREABLE_LINK', payload: link });
      return link.id;
    },
  };

  const value: CustomPokemonContextType = {
    ...basePokemon,
    customState,
    customActions,
  };

  return (
    <CustomPokemonContext.Provider value={value}>
      {children}
    </CustomPokemonContext.Provider>
  );
}

export function useCustomPokemon() {
  const context = useContext(CustomPokemonContext);
  if (context === undefined) {
    throw new Error('useCustomPokemon must be used within a CustomPokemonProvider');
  }
  return context;
}
```

### 2. Advanced Pokemon Comparison

```typescript
/**
 * PokemonComparison.tsx
 * Compare multiple Pokemon side by side
 */

import React from 'react';
import { useCustomPokemon } from './CustomPokemonProvider';
import { useExtendedPokemon } from '@/hooks';

export default function PokemonComparison() {
  const { customState, customActions } = useCustomPokemon();
  const { comparisonList } = customState;

  if (comparisonList.length === 0) {
    return (
      <div className="empty-comparison">
        <h2>Pokémon Comparison</h2>
        <p>Add Pokémon to compare their stats and abilities</p>
      </div>
    );
  }

  return (
    <div className="pokemon-comparison">
      <div className="comparison-header">
        <h2>Comparing {comparisonList.length} Pokémon</h2>
        <button
          onClick={() => customActions.createShareableLink('comparison', comparisonList)}
          className="share-button"
        >
          Share Comparison
        </button>
      </div>

      <div className="comparison-table">
        <div className="comparison-header-row">
          <div className="stat-label">Feature</div>
          {comparisonList.map(pokemonId => (
            <PokemonComparisonHeader key={pokemonId} pokemonId={pokemonId} />
          ))}
        </div>

        {/* Basic Info Comparison */}
        <ComparisonSection title="Basic Information">
          <ComparisonRow label="Name">
            {comparisonList.map(pokemonId => (
              <PokemonName key={pokemonId} pokemonId={pokemonId} />
            ))}
          </ComparisonRow>
          <ComparisonRow label="Type">
            {comparisonList.map(pokemonId => (
              <PokemonTypes key={pokemonId} pokemonId={pokemonId} />
            ))}
          </ComparisonRow>
          <ComparisonRow label="Height">
            {comparisonList.map(pokemonId => (
              <PokemonHeight key={pokemonId} pokemonId={pokemonId} />
            ))}
          </ComparisonRow>
          <ComparisonRow label="Weight">
            {comparisonList.map(pokemonId => (
              <PokemonWeight key={pokemonId} pokemonId={pokemonId} />
            ))}
          </ComparisonRow>
        </ComparisonSection>

        {/* Stats Comparison */}
        <ComparisonSection title="Battle Stats">
          <StatComparisonRow stat="hp" label="HP" pokemonIds={comparisonList} />
          <StatComparisonRow stat="attack" label="Attack" pokemonIds={comparisonList} />
          <StatComparisonRow stat="defense" label="Defense" pokemonIds={comparisonList} />
          <StatComparisonRow stat="specialAttack" label="Sp. Atk" pokemonIds={comparisonList} />
          <StatComparisonRow stat="specialDefense" label="Sp. Def" pokemonIds={comparisonList} />
          <StatComparisonRow stat="speed" label="Speed" pokemonIds={comparisonList} />
        </ComparisonSection>
      </div>
    </div>
  );
}

function StatComparisonRow({ stat, label, pokemonIds }: {
  stat: string;
  label: string;
  pokemonIds: number[];
}) {
  return (
    <ComparisonRow label={label}>
      {pokemonIds.map(pokemonId => (
        <StatBar key={pokemonId} pokemonId={pokemonId} stat={stat} />
      ))}
    </ComparisonRow>
  );
}

function StatBar({ pokemonId, stat }: { pokemonId: number; stat: string }) {
  const { data: pokemon } = useExtendedPokemon(pokemonId);

  if (!pokemon) return <div>-</div>;

  const value = pokemon.stats[stat as keyof typeof pokemon.stats];
  const maxValue = 255; // Maximum possible stat value
  const percentage = (value / maxValue) * 100;

  return (
    <div className="stat-bar-container">
      <div className="stat-value">{value}</div>
      <div className="stat-bar">
        <div
          className="stat-fill"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
```

### 3. Real-time Pokemon Battle Simulator

```typescript
/**
 * PokemonBattleSimulator.tsx
 * Simulate battles between Pokemon with real-time updates
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useExtendedPokemon } from '@/hooks';

interface BattleState {
  pokemon1: PokemonBattleState;
  pokemon2: PokemonBattleState;
  currentTurn: 1 | 2;
  battleLog: BattleLogEntry[];
  status: 'idle' | 'active' | 'finished';
  winner: 1 | 2 | null;
}

interface PokemonBattleState {
  id: number;
  currentHp: number;
  maxHp: number;
  status: string[];
  statStages: Record<string, number>;
}

interface BattleLogEntry {
  turn: number;
  pokemon: 1 | 2;
  action: string;
  result: string;
  timestamp: Date;
}

export default function PokemonBattleSimulator({
  pokemon1Id,
  pokemon2Id
}: {
  pokemon1Id: number;
  pokemon2Id: number;
}) {
  const { data: pokemon1 } = useExtendedPokemon(pokemon1Id);
  const { data: pokemon2 } = useExtendedPokemon(pokemon2Id);

  const [battleState, setBattleState] = useState<BattleState | null>(null);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  // Initialize battle
  useEffect(() => {
    if (pokemon1 && pokemon2 && !battleState) {
      setBattleState({
        pokemon1: {
          id: pokemon1Id,
          currentHp: pokemon1.stats.hp,
          maxHp: pokemon1.stats.hp,
          status: [],
          statStages: {},
        },
        pokemon2: {
          id: pokemon2Id,
          currentHp: pokemon2.stats.hp,
          maxHp: pokemon2.stats.hp,
          status: [],
          statStages: {},
        },
        currentTurn: 1,
        battleLog: [],
        status: 'idle',
        winner: null,
      });
    }
  }, [pokemon1, pokemon2, battleState]);

  const executeTurn = useCallback((attacker: 1 | 2, move: string) => {
    if (!battleState || battleState.status !== 'active') return;

    const defender = attacker === 1 ? 2 : 1;
    const attackerState = battleState[`pokemon${attacker}` as keyof BattleState] as PokemonBattleState;
    const defenderState = battleState[`pokemon${defender}` as keyof BattleState] as PokemonBattleState;

    // Calculate damage (simplified)
    const damage = calculateDamage(attackerState, defenderState, move);
    const newHp = Math.max(0, defenderState.currentHp - damage);

    // Update battle state
    setBattleState(prev => {
      if (!prev) return null;

      const newState = { ...prev };
      (newState[`pokemon${defender}` as keyof BattleState] as PokemonBattleState).currentHp = newHp;

      // Add to battle log
      newState.battleLog.push({
        turn: newState.battleLog.length + 1,
        pokemon: attacker,
        action: `used ${move}`,
        result: `dealt ${damage} damage`,
        timestamp: new Date(),
      });

      // Check for winner
      if (newHp === 0) {
        newState.status = 'finished';
        newState.winner = attacker;
      } else {
        newState.currentTurn = defender;
      }

      return newState;
    });
  }, [battleState]);

  const startBattle = () => {
    if (battleState) {
      setBattleState({ ...battleState, status: 'active' });
    }
  };

  const resetBattle = () => {
    if (pokemon1 && pokemon2) {
      setBattleState(null);
      setIsAutoPlaying(false);
    }
  };

  // Auto-play functionality
  useEffect(() => {
    if (!isAutoPlaying || !battleState || battleState.status !== 'active') return;

    const timer = setTimeout(() => {
      // Simulate AI move selection
      const availableMoves = ['tackle', 'quick-attack', 'thunderbolt']; // Simplified
      const randomMove = availableMoves[Math.floor(Math.random() * availableMoves.length)];
      executeTurn(battleState.currentTurn, randomMove);
    }, 2000);

    return () => clearTimeout(timer);
  }, [isAutoPlaying, battleState, executeTurn]);

  if (!pokemon1 || !pokemon2 || !battleState) {
    return <div>Loading battle...</div>;
  }

  return (
    <div className="pokemon-battle-simulator">
      <div className="battle-arena">
        <div className="pokemon-slot pokemon-1">
          <PokemonBattleDisplay
            pokemon={pokemon1}
            battleState={battleState.pokemon1}
            isActive={battleState.currentTurn === 1}
          />
        </div>

        <div className="battle-controls">
          <div className="battle-status">
            {battleState.status === 'idle' && (
              <button onClick={startBattle} className="start-battle-btn">
                Start Battle
              </button>
            )}
            {battleState.status === 'active' && (
              <div className="active-battle">
                <p>Turn {battleState.battleState.currentTurn}</p>
                <button
                  onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                  className="auto-play-btn"
                >
                  {isAutoPlaying ? 'Stop Auto' : 'Auto Play'}
                </button>
              </div>
            )}
            {battleState.status === 'finished' && (
              <div className="battle-finished">
                <h3>Winner: Pokemon {battleState.winner}!</h3>
                <button onClick={resetBattle} className="reset-battle-btn">
                  New Battle
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="pokemon-slot pokemon-2">
          <PokemonBattleDisplay
            pokemon={pokemon2}
            battleState={battleState.pokemon2}
            isActive={battleState.currentTurn === 2}
          />
        </div>
      </div>

      {/* Battle Log */}
      <div className="battle-log">
        <h3>Battle Log</h3>
        <div className="log-entries">
          {battleState.battleLog.slice(-10).reverse().map((entry, index) => (
            <div key={index} className="log-entry">
              <span className="log-pokemon">Pokemon {entry.pokemon}</span>
              <span className="log-action">{entry.action}</span>
              <span className="log-result">{entry.result}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PokemonBattleDisplay({
  pokemon,
  battleState,
  isActive
}: {
  pokemon: ExtendedPokemon;
  battleState: PokemonBattleState;
  isActive: boolean;
}) {
  const hpPercentage = (battleState.currentHp / battleState.maxHp) * 100;

  return (
    <div className={`pokemon-battle-display ${isActive ? 'active' : ''}`}>
      <img
        src={pokemon.image}
        alt={pokemon.name}
        className="pokemon-sprite"
      />
      <h3>{pokemon.name}</h3>

      <div className="hp-bar">
        <div className="hp-label">
          HP: {battleState.currentHp}/{battleState.maxHp}
        </div>
        <div className="hp-bar-container">
          <div
            className="hp-fill"
            style={{ width: `${hpPercentage}%` }}
          />
        </div>
      </div>

      {battleState.status.length > 0 && (
        <div className="status-effects">
          {battleState.status.map(status => (
            <span key={status} className="status-badge">
              {status}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
```

## Custom Component Development

### 1. Creating a Custom Pokemon Card

```typescript
/**
 * EnhancedPokemonCard.tsx
 * Custom Pokemon card with additional features
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pokemon } from '@/types';
import { useExtendedPokemon } from '@/hooks';
import { useFavorites } from '@/contexts';

interface EnhancedPokemonCardProps {
  pokemon: Pokemon;
  variant?: 'default' | 'compact' | 'detailed';
  showComparison?: boolean;
  onCompareToggle?: (pokemonId: number) => void;
  isComparing?: boolean;
}

export default function EnhancedPokemonCard({
  pokemon,
  variant = 'default',
  showComparison = false,
  onCompareToggle,
  isComparing = false
}: EnhancedPokemonCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { data: extendedPokemon, isLoading } = useExtendedPokemon(pokemon.id);
  const [isHovered, setIsHovered] = useState(false);

  const handleFavoriteToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleFavorite(pokemon.id);
  };

  const handleCompareToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    onCompareToggle?.(pokemon.id);
  };

  if (isLoading) {
    return <PokemonCardSkeleton variant={variant} />;
  }

  const renderContent = () => {
    switch (variant) {
      case 'compact':
        return <CompactView pokemon={pokemon} extended={extendedPokemon} />;
      case 'detailed':
        return <DetailedView pokemon={pokemon} extended={extendedPokemon} />;
      default:
        return <DefaultView pokemon={pokemon} extended={extendedPokemon} />;
    }
  };

  return (
    <Link
      to={`/pokemon/${pokemon.id}`}
      className={`pokemon-card enhanced ${variant} ${isHovered ? 'hovered' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="card-image">
        <img
          src={extendedPokemon?.image || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`}
          alt={pokemon.name}
          loading="lazy"
        />

        {/* Action Buttons */}
        <div className="card-actions">
          <button
            onClick={handleFavoriteToggle}
            className={`favorite-btn ${isFavorite(pokemon.id) ? 'active' : ''}`}
            aria-label={isFavorite(pokemon.id) ? 'Remove from favorites' : 'Add to favorites'}
          >
            <HeartIcon filled={isFavorite(pokemon.id)} />
          </button>

          {showComparison && (
            <button
              onClick={handleCompareToggle}
              className={`compare-btn ${isComparing ? 'active' : ''}`}
              aria-label={isComparing ? 'Remove from comparison' : 'Add to comparison'}
            >
              <CompareIcon active={isComparing} />
            </button>
          )}
        </div>
      </div>

      {renderContent()}
    </Link>
  );
}

function DefaultView({ pokemon, extended }: {
  pokemon: Pokemon;
  extended?: ExtendedPokemon;
}) {
  return (
    <div className="card-content">
      <div className="card-header">
        <span className="pokemon-id">#{String(pokemon.id).padStart(3, '0')}</span>
        <h3 className="pokemon-name">{pokemon.name}</h3>
      </div>

      <div className="pokemon-types">
        {extended?.types.map((type, index) => (
          <span key={index} className={`type-badge ${type.type.name}`}>
            {type.type.name}
          </span>
        ))}
      </div>

      <div className="pokemon-stats-preview">
        {extended?.stats && (
          <div className="stats-grid">
            <StatBar label="HP" value={extended.stats.hp} max={255} />
            <StatBar label="ATK" value={extended.stats.attack} max={255} />
          </div>
        )}
      </div>
    </div>
  );
}

function CompactView({ pokemon, extended }: {
  pokemon: Pokemon;
  extended?: ExtendedPokemon;
}) {
  return (
    <div className="card-content compact">
      <div className="compact-header">
        <span className="pokemon-id">#{String(pokemon.id).padStart(3, '0')}</span>
        <h3 className="pokemon-name">{pokemon.name}</h3>
      </div>

      <div className="compact-types">
        {extended?.types.slice(0, 2).map((type, index) => (
          <span key={index} className={`type-badge small ${type.type.name}`}>
            {type.type.name}
          </span>
        ))}
      </div>
    </div>
  );
}

function DetailedView({ pokemon, extended }: {
  pokemon: Pokemon;
  extended?: ExtendedPokemon;
}) {
  return (
    <div className="card-content detailed">
      <div className="detailed-header">
        <span className="pokemon-id">#{String(pokemon.id).padStart(3, '0')}</span>
        <h3 className="pokemon-name">{pokemon.name}</h3>
        <div className="pokemon-info">
          <span>Height: {pokemon.height / 10}m</span>
          <span>Weight: {pokemon.weight / 10}kg</span>
        </div>
      </div>

      <div className="pokemon-types">
        {extended?.types.map((type, index) => (
          <span key={index} className={`type-badge ${type.type.name}`}>
            {type.type.name}
          </span>
        ))}
      </div>

      <div className="detailed-stats">
        {extended?.stats && (
          <div className="stats-list">
            {Object.entries(extended.stats).map(([stat, value]) => (
              <div key={stat} className="stat-item">
                <span className="stat-label">{stat.toUpperCase()}</span>
                <StatBar value={value} max={255} showLabel={false} />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="pokemon-abilities">
        <h4>Abilities</h4>
        {extended?.abilities.map((ability, index) => (
          <span key={index} className="ability-badge">
            {ability}
          </span>
        ))}
      </div>
    </div>
  );
}
```

### 2. Custom Hook Development

```typescript
/**
 * usePokemonComparison.ts
 * Custom hook for managing Pokemon comparisons
 */

import { useState, useCallback, useMemo } from 'react';
import { useExtendedPokemon } from '@/hooks';
import { Pokemon } from '@/types';

interface ComparisonData {
  pokemon1: ExtendedPokemon | null;
  pokemon2: ExtendedPokemon | null;
  comparison: PokemonComparison | null;
}

interface PokemonComparison {
  statAdvantages: StatAdvantage[];
  typeAdvantages: TypeAdvantage[];
  overallWinner: 1 | 2 | 'tie';
  confidence: number;
}

interface StatAdvantage {
  stat: string;
  winner: 1 | 2;
  difference: number;
  percentage: number;
}

interface TypeAdvantage {
  attacker: 1 | 2;
  defender: 1 | 2;
  multiplier: number;
  effectiveMoves: string[];
}

export function usePokemonComparison(
  pokemon1Id: number | null,
  pokemon2Id: number | null
) {
  const { data: pokemon1 } = useExtendedPokemon(pokemon1Id!, !!pokemon1Id);
  const { data: pokemon2 } = useExtendedPokemon(pokemon2Id!, !!pokemon2Id);

  const comparison = useMemo(() => {
    if (!pokemon1 || !pokemon2) return null;

    return {
      statAdvantages: calculateStatAdvantages(pokemon1, pokemon2),
      typeAdvantages: calculateTypeAdvantages(pokemon1, pokemon2),
      overallWinner: determineOverallWinner(pokemon1, pokemon2),
      confidence: calculateBattleConfidence(pokemon1, pokemon2),
    };
  }, [pokemon1, pokemon2]);

  const getStatComparison = useCallback((stat: keyof ExtendedPokemon['stats']) => {
    if (!pokemon1 || !pokemon2) return null;

    const value1 = pokemon1.stats[stat];
    const value2 = pokemon2.stats[stat];
    const difference = value1 - value2;
    const winner = difference > 0 ? 1 : difference < 0 ? 2 : 'tie';

    return {
      pokemon1: value1,
      pokemon2: value2,
      difference,
      winner,
      percentage: Math.abs(difference) / Math.max(value1, value2) * 100,
    };
  }, [pokemon1, pokemon2]);

  const getTypeMatchup = useCallback(() => {
    if (!pokemon1 || !pokemon2) return null;

    return calculateTypeMatchup(pokemon1.types, pokemon2.types);
  }, [pokemon1, pokemon2]);

  const getBattlePrediction = useCallback(() => {
    if (!comparison) return null;

    return {
      winner: comparison.overallWinner,
      confidence: comparison.confidence,
      keyFactors: [
        ...comparison.statAdvantages.slice(0, 3),
        ...comparison.typeAdvantages.slice(0, 2),
      ],
      recommendation: generateBattleRecommendation(comparison),
    };
  }, [comparison]);

  return {
    pokemon1,
    pokemon2,
    comparison,
    getStatComparison,
    getTypeMatchup,
    getBattlePrediction,
    isReady: !!pokemon1 && !!pokemon2 && !!comparison,
  };
}

// Helper functions
function calculateStatAdvantages(pokemon1: ExtendedPokemon, pokemon2: ExtendedPokemon): StatAdvantage[] {
  const advantages: StatAdvantage[] = [];

  Object.keys(pokemon1.stats).forEach(stat => {
    const statKey = stat as keyof ExtendedPokemon['stats'];
    const value1 = pokemon1.stats[statKey];
    const value2 = pokemon2.stats[statKey];
    const difference = value1 - value2;

    if (Math.abs(difference) > 10) { // Only significant differences
      const winner = difference > 0 ? 1 : 2;
      const percentage = (Math.abs(difference) / Math.max(value1, value2)) * 100;

      advantages.push({
        stat: statKey,
        winner,
        difference: Math.abs(difference),
        percentage,
      });
    }
  });

  return advantages.sort((a, b) => b.percentage - a.percentage);
}

function calculateTypeAdvantages(pokemon1: ExtendedPokemon, pokemon2: ExtendedPokemon): TypeAdvantage[] {
  const advantages: TypeAdvantage[] = [];

  // Calculate type effectiveness from pokemon1 to pokemon2
  const effectiveness1to2 = calculateTypeEffectiveness(pokemon1.types, pokemon2.types);
  const effectiveness2to1 = calculateTypeEffectiveness(pokemon2.types, pokemon1.types);

  if (effectiveness1to2 > 1) {
    advantages.push({
      attacker: 1,
      defender: 2,
      multiplier: effectiveness1to2,
      effectiveMoves: getEffectiveMoves(pokemon1, pokemon2.types),
    });
  }

  if (effectiveness2to1 > 1) {
    advantages.push({
      attacker: 2,
      defender: 1,
      multiplier: effectiveness2to1,
      effectiveMoves: getEffectiveMoves(pokemon2, pokemon1.types),
    });
  }

  return advantages;
}

function determineOverallWinner(pokemon1: ExtendedPokemon, pokemon2: ExtendedPokemon): 1 | 2 | 'tie' {
  // Calculate total stats
  const totalStats1 = Object.values(pokemon1.stats).reduce((sum, stat) => sum + stat, 0);
  const totalStats2 = Object.values(pokemon2.stats).reduce((sum, stat) => sum + stat, 0);

  const statDifference = totalStats1 - totalStats2;
  const typeAdvantage = calculateTypeAdvantage(pokemon1, pokemon2);

  // Weighted scoring
  const score1 = totalStats1 + (typeAdvantage > 1 ? 50 : 0);
  const score2 = totalStats2 + (typeAdvantage < 1 ? 50 : 0);

  if (Math.abs(score1 - score2) < 20) return 'tie';
  return score1 > score2 ? 1 : 2;
}

function calculateBattleConfidence(pokemon1: ExtendedPokemon, pokemon2: ExtendedPokemon): number {
  const winner = determineOverallWinner(pokemon1, pokemon2);
  const totalStats1 = Object.values(pokemon1.stats).reduce((sum, stat) => sum + stat, 0);
  const totalStats2 = Object.values(pokemon2.stats).reduce((sum, stat) => sum + stat, 0);

  const higherStats = Math.max(totalStats1, totalStats2);
  const lowerStats = Math.min(totalStats1, totalStats2);

  return Math.min(95, ((higherStats - lowerStats) / higherStats) * 100);
}
```

## API Integration Examples

### 1. Custom API Service

```typescript
/**
 * CustomPokemonApiService.ts
 * Extended API service with additional endpoints
 */

import { pokemonApi } from '@/services/pokemonApi';
import { Pokemon, PokemonDetails } from '@/types';

class CustomPokemonApiService extends pokemonApi {
  constructor() {
    super();
    // Add custom interceptors
    this.setupCustomInterceptors();
  }

  private setupCustomInterceptors() {
    // Request interceptor for custom headers
    this.api.interceptors.request.use((config) => {
      config.headers['X-Client-Version'] = '1.0.0';
      config.headers['X-Request-ID'] = this.generateRequestId();
      return config;
    });

    // Response interceptor for custom error handling
    this.api.interceptors.response.use(
      (response) => {
        // Log successful requests in development
        if (process.env.NODE_ENV === 'development') {
          console.log(`[API Success] ${response.config.method?.toUpperCase()} ${response.config.url}`);
        }
        return response;
      },
      (error) => {
        // Custom error handling
        this.handleCustomError(error);
        return Promise.reject(error);
      }
    );
  }

  // Custom endpoints
  async getPokemonWeaknesses(pokemonId: number | string): Promise<string[]> {
    try {
      const pokemon = await this.getPokemonDetails(pokemonId);
      const weaknesses: string[] = [];

      // Calculate weaknesses based on types
      for (const typeInfo of pokemon.types) {
        const typeData = await this.getTypeDetails(typeInfo.type.name);
        weaknesses.push(...typeData.damage_relations.double_damage_from.map(t => t.name));
      }

      // Remove duplicates
      return [...new Set(weaknesses)];
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getPokemonEvolutionChain(pokemonId: number | string): Promise<Pokemon[]> {
    try {
      const species = await this.getPokemonSpecies(pokemonId);
      const evolutionChainUrl = species.evolution_chain.url;
      const chainId = evolutionChainUrl.split('/').slice(-2, -1)[0];

      const evolutionChain = await this.getEvolutionChain(parseInt(chainId));
      return this.extractEvolutionPokemon(evolutionChain.chain);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getPokemonMoves(pokemonId: number | string, learnMethod?: string): Promise<PokemonMove[]> {
    try {
      const pokemon = await this.getPokemonDetails(pokemonId);

      let moves = pokemon.moves;

      if (learnMethod) {
        moves = moves.filter(move =>
          move.version_group_details.some(detail =>
            detail.move_learn_method.name === learnMethod
          )
        );
      }

      // Fetch detailed move information
      const detailedMoves = await Promise.all(
        moves.slice(0, 20).map(async (move) => {
          const moveDetails = await this.getMoveDetails(move.move.name);
          return {
            ...move,
            details: moveDetails,
          };
        })
      );

      return detailedMoves;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async searchPokemonAdvanced(criteria: AdvancedSearchCriteria): Promise<Pokemon[]> {
    try {
      // Start with basic list
      const response = await this.getPokemonList({ page: 0, limit: 1000 });
      let results = response.data;

      // Apply filters
      if (criteria.types && criteria.types.length > 0) {
        results = await this.filterByTypes(results, criteria.types);
      }

      if (criteria.abilities && criteria.abilities.length > 0) {
        results = await this.filterByAbilities(results, criteria.abilities);
      }

      if (criteria.minStats) {
        results = await this.filterByMinStats(results, criteria.minStats);
      }

      if (criteria.maxStats) {
        results = await this.filterByMaxStats(results, criteria.maxStats);
      }

      // Apply sorting
      if (criteria.sortBy) {
        results = this.sortPokemon(results, criteria.sortBy, criteria.sortOrder);
      }

      // Apply limit
      if (criteria.limit) {
        results = results.slice(0, criteria.limit);
      }

      return results;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Utility methods
  private async filterByTypes(pokemon: Pokemon[], types: string[]): Promise<Pokemon[]> {
    const typePromises = pokemon.map(async (p) => {
      const details = await this.getPokemonDetails(p.id);
      const pokemonTypes = details.types.map(t => t.type.name);
      return types.every(type => pokemonTypes.includes(type)) ? p : null;
    });

    const results = await Promise.all(typePromises);
    return results.filter(Boolean) as Pokemon[];
  }

  private async filterByAbilities(pokemon: Pokemon[], abilities: string[]): Promise<Pokemon[]> {
    const abilityPromises = pokemon.map(async (p) => {
      const details = await this.getPokemonDetails(p.id);
      const pokemonAbilities = details.abilities.map(a => a.ability.name);
      return abilities.some(ability => pokemonAbilities.includes(ability)) ? p : null;
    });

    const results = await Promise.all(abilityPromises);
    return results.filter(Boolean) as Pokemon[];
  }

  private sortPokemon(
    pokemon: Pokemon[],
    sortBy: string,
    sortOrder: 'asc' | 'desc' = 'asc'
  ): Pokemon[] {
    return [...pokemon].sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'id':
          comparison = a.id - b.id;
          break;
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'weight':
          comparison = a.weight - b.weight;
          break;
        case 'height':
          comparison = a.height - b.height;
          break;
        default:
          comparison = 0;
      }

      return sortOrder === 'desc' ? -comparison : comparison;
    });
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private handleCustomError(error: any) {
    // Custom error handling logic
    if (error.response?.status === 429) {
      console.warn('Rate limit exceeded, backing off...');
      // Implement exponential backoff
    }
  }
}

interface AdvancedSearchCriteria {
  types?: string[];
  abilities?: string[];
  minStats?: Partial<StatRange>;
  maxStats?: Partial<StatRange>;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  limit?: number;
}

interface StatRange {
  hp?: number;
  attack?: number;
  defense?: number;
  'special-attack'?: number;
  'special-defense'?: number;
  speed?: number;
}

// Export singleton instance
export const customPokemonApi = new CustomPokemonApiService();
```

### 2. Integration with External APIs

```typescript
/**
 * ExternalApiIntegration.ts
 * Integration with external Pokemon-related APIs
 */

class ExternalApiIntegration {
  private readonly POKEDEX_API_BASE = 'https://pokeapi.co/api/v2';
  private readonly SPRITE_API_BASE = 'https://raw.githubusercontent.com/PokeAPI/sprites/master';
  private readonly ARTWORK_API_BASE = 'https://assets.pokemon.com/assets/cms2/img/pokedex/full';

  // Get high-quality artwork
  async getPokemonArtwork(pokemonId: number): Promise<string> {
    const paddedId = pokemonId.toString().padStart(3, '0');
    return `${this.ARTWORK_API_BASE}/${paddedId}.png`;
  }

  // Get animated sprites
  async getAnimatedSprite(pokemonId: number, shiny: boolean = false): Promise<string> {
    const baseUrl = shiny
      ? `${this.SPRITE_API_BASE}/sprites/pokemon/shiny`
      : `${this.SPRITE_API_BASE}/sprites/pokemon`;
    return `${baseUrl}/${pokemonId}.gif`;
  }

  // Get Pokemon cries/sounds
  async getPokemonCry(pokemonId: number): Promise<string> {
    // Using a proxy for CORS issues
    return `https://pokemoncries.com/cries/${pokemonId}.mp3`;
  }

  // Get Pokemon locations
  async getPokemonLocations(pokemonId: number): Promise<Location[]> {
    try {
      const response = await fetch(`${this.POKEDEX_API_BASE}/pokemon/${pokemonId}/encounters`);
      const encounters = await response.json();

      return encounters.map((encounter: any) => ({
        location: encounter.location_area.name,
        method: encounter.version_details[0]?.encounter_details[0]?.method?.name,
        minLevel: encounter.version_details[0]?.encounter_details[0]?.min_level,
        maxLevel: encounter.version_details[0]?.encounter_details[0]?.max_level,
        chance: encounter.version_details[0]?.encounter_details[0]?.chance,
      }));
    } catch (error) {
      console.error('Error fetching locations:', error);
      return [];
    }
  }

  // Get Pokemon evolution details
  async getEvolutionDetails(pokemonId: number): Promise<EvolutionDetail[]> {
    try {
      const species = await fetch(`${this.POKEDEX_API_BASE}/pokemon-species/${pokemonId}`);
      const speciesData = await species.json();

      const evolutionChainId = speciesData.evolution_chain.url.split('/')[6];
      const evolutionChain = await fetch(`${this.POKEDEX_API_BASE}/evolution-chain/${evolutionChainId}`);
      const chainData = await evolutionChain.json();

      return this.extractEvolutionDetails(chainData.chain);
    } catch (error) {
      console.error('Error fetching evolution details:', error);
      return [];
    }
  }

  // Get Pokemon with full details (aggregated)
  async getFullPokemonDetails(pokemonId: number): Promise<FullPokemonDetails> {
    const [basicDetails, species, locations, evolution] = await Promise.all([
      fetch(`${this.POKEDEX_API_BASE}/pokemon/${pokemonId}`).then(r => r.json()),
      fetch(`${this.POKEDEX_API_BASE}/pokemon-species/${pokemonId}`).then(r => r.json()),
      this.getPokemonLocations(pokemonId),
      this.getEvolutionDetails(pokemonId),
    ]);

    return {
      ...basicDetails,
      species,
      locations,
      evolution,
      artwork: await this.getPokemonArtwork(pokemonId),
      animatedSprite: await this.getAnimatedSprite(pokemonId),
      cry: await this.getPokemonCry(pokemonId),
    };
  }

  private extractEvolutionDetails(chain: any): EvolutionDetail[] {
    const details: EvolutionDetail[] = [];

    const extractStage = (stage: any, depth: number = 0) => {
      if (stage.evolves_to.length > 0) {
        stage.evolves_to.forEach((evolution: any) => {
          details.push({
            from: stage.species.name,
            to: evolution.species.name,
            method: evolution.evolution_details[0]?.trigger?.name,
            conditions: {
              minLevel: evolution.evolution_details[0]?.min_level,
              item: evolution.evolution_details[0]?.item?.name,
              timeOfDay: evolution.evolution_details[0]?.time_of_day,
              knownMove: evolution.evolution_details[0]?.known_move?.name,
              minHappiness: evolution.evolution_details[0]?.min_happiness,
              location: evolution.evolution_details[0]?.location?.name,
            },
            depth,
          });

          extractStage(evolution, depth + 1);
        });
      }
    };

    extractStage(chain);
    return details;
  }
}

interface Location {
  location: string;
  method: string;
  minLevel: number;
  maxLevel: number;
  chance: number;
}

interface EvolutionDetail {
  from: string;
  to: string;
  method: string;
  conditions: {
    minLevel?: number;
    item?: string;
    timeOfDay?: string;
    knownMove?: string;
    minHappiness?: number;
    location?: string;
  };
  depth: number;
}

interface FullPokemonDetails extends PokemonDetails {
  species: any;
  locations: Location[];
  evolution: EvolutionDetail[];
  artwork: string;
  animatedSprite: string;
  cry: string;
}

export const externalApi = new ExternalApiIntegration();
```

## Performance Optimization

### 1. Component Optimization

```typescript
/**
 * OptimizedPokemonList.tsx
 * Performance-optimized Pokemon list component
 */

import React, { memo, useMemo, useCallback } from 'react';
import { PokemonCard } from '@/components';
import { usePokemonList, usePokemonTypes } from '@/hooks';

interface OptimizedPokemonListProps {
  limit?: number;
  filters?: PokemonFilterState;
  onPokemonSelect?: (pokemon: Pokemon) => void;
}

const OptimizedPokemonList = memo<OptimizedPokemonListProps>(({
  limit = 20,
  filters,
  onPokemonSelect
}) => {
  const { data, isLoading, error } = usePokemonList(0, limit);
  const { data: types } = usePokemonTypes();

  // Memoize filtered and sorted Pokemon
  const filteredPokemon = useMemo(() => {
    if (!data?.data) return [];

    let filtered = data.data;

    if (filters?.search) {
      filtered = filtered.filter(pokemon =>
        pokemon.name.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    if (filters?.type) {
      filtered = filtered.filter(pokemon =>
        pokemon.types.some(type => type.type.name === filters.type)
      );
    }

    if (filters?.sortBy) {
      filtered.sort((a, b) => {
        const comparison = a[filters.sortBy] > b[filters.sortBy] ? 1 : -1;
        return filters.sortOrder === 'desc' ? -comparison : comparison;
      });
    }

    return filtered;
  }, [data?.data, filters]);

  // Memoize Pokemon card components
  const pokemonCards = useMemo(() => {
    return filteredPokemon.map(pokemon => (
      <PokemonCard
        key={pokemon.id}
        pokemon={pokemon}
        onClick={onPokemonSelect}
      />
    ));
  }, [filteredPokemon, onPokemonSelect]);

  // Memoize event handlers
  const handleScroll = useCallback(() => {
    // Implement infinite scroll logic
  }, []);

  // Add scroll listener
  React.useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  if (error) {
    return <ErrorMessage error={error} />;
  }

  if (isLoading) {
    return <PokemonListSkeleton count={limit} />;
  }

  return (
    <div className="optimized-pokemon-list">
      <div className="pokemon-grid">
        {pokemonCards}
      </div>
    </div>
  );
});

OptimizedPokemonList.displayName = 'OptimizedPokemonList';

export default OptimizedPokemonList;
```

### 2. Data Caching Strategy

```typescript
/**
 * CacheManager.ts
 * Advanced caching management for Pokemon data
 */

class CacheManager {
  private cache = new Map<string, CacheEntry>();
  private readonly DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes
  private readonly MAX_CACHE_SIZE = 1000;

  set<T>(key: string, data: T, ttl: number = this.DEFAULT_TTL): void {
    // Implement LRU eviction if cache is full
    if (this.cache.size >= this.MAX_CACHE_SIZE) {
      this.evictOldest();
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    if (this.isExpired(entry)) {
      this.cache.delete(key);
      return null;
    }

    return entry.data as T;
  }

  invalidate(pattern: string | RegExp): void {
    const keys = Array.from(this.cache.keys());

    keys.forEach(key => {
      if (typeof pattern === 'string') {
        if (key.includes(pattern)) {
          this.cache.delete(key);
        }
      } else if (pattern instanceof RegExp) {
        if (pattern.test(key)) {
          this.cache.delete(key);
        }
      }
    });
  }

  clear(): void {
    this.cache.clear();
  }

  getStats(): CacheStats {
    const entries = Array.from(this.cache.values());
    const now = Date.now();

    return {
      total: this.cache.size,
      expired: entries.filter(entry => this.isExpired(entry)).length,
      memoryUsage: this.estimateMemoryUsage(),
      hitRate: this.calculateHitRate(),
    };
  }

  private isExpired(entry: CacheEntry): boolean {
    return Date.now() - entry.timestamp > entry.ttl;
  }

  private evictOldest(): void {
    const oldestKey = Array.from(this.cache.keys())[0];
    this.cache.delete(oldestKey);
  }

  private estimateMemoryUsage(): number {
    // Rough estimation of memory usage in bytes
    let totalSize = 0;

    for (const [key, entry] of this.cache.entries()) {
      totalSize += key.length * 2; // String characters
      totalSize += JSON.stringify(entry.data).length * 2;
      totalSize += 16; // Timestamp and TTL
    }

    return totalSize;
  }

  private calculateHitRate(): number {
    // This would require tracking hits and misses
    return 0.85; // Placeholder
  }
}

interface CacheEntry {
  data: any;
  timestamp: number;
  ttl: number;
}

interface CacheStats {
  total: number;
  expired: number;
  memoryUsage: number;
  hitRate: number;
}

export const cacheManager = new CacheManager();
```

This comprehensive usage examples and integration guide provides developers with practical patterns and advanced implementations for extending and customizing the Pokédex application.