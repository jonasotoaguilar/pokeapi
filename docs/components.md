# Component Documentation

This document provides comprehensive documentation for all React components in the Pokédex application, including props, usage examples, and implementation details.

## Table of Contents

- [Overview](#overview)
- [Core Components](#core-components)
- [Pokemon Components](#pokemon-components)
- [Page Components](#page-components)
- [Utility Components](#utility-components)
- [Component Architecture](#component-architecture)
- [Best Practices](#best-practices)

## Overview

The Pokédex application follows a modular component architecture with clear separation of concerns. Components are organized by functionality and designed for reusability and maintainability.

### Component Structure

```
src/components/
├── Header.tsx
├── PokemonCard.tsx
├── PokemonDetail.tsx
├── PokemonList.tsx
├── LoadingSpinner.tsx
└── index.ts

src/pages/
├── HomePage.tsx
├── PokemonDetailPage.tsx
├── FavoritesPage.tsx
└── NotFoundPage.tsx
```

### Design Principles

- **Single Responsibility**: Each component has one clear purpose
- **Reusable**: Components are designed to be used in multiple contexts
- **TypeScript**: All components are fully typed
- **Accessible**: Components follow accessibility best practices
- **Responsive**: Mobile-first design with responsive layouts

## Core Components

### Header

**Location**: `src/components/Header.tsx`

The main navigation header with routing links and user interface elements.

#### Props

```typescript
interface HeaderProps {
  // No props - uses context for state management
}
```

#### Features

- Navigation links to main routes
- Responsive design for mobile/desktop
- Integration with Pokemon context
- Search functionality
- User favorites indicator

#### Usage Example

```typescript
import Header from '@/components/Header';

function App() {
  return (
    <div>
      <Header />
      <main>
        {/* App content */}
      </main>
    </div>
  );
}
```

#### Implementation Details

```typescript
/**
 * Header Component
 * Main navigation header with search and navigation links
 */

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useFavorites } from '@/contexts';

export function Header() {
  const location = useLocation();
  const { favoriteCount } = useFavorites();

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <img
              src="/pokeball-icon.png"
              alt="Pokédex"
              className="w-8 h-8"
            />
            <span className="text-xl font-bold text-gray-900">
              Pokédex
            </span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link
              to="/"
              className={`text-gray-700 hover:text-blue-600 ${
                isActive('/') ? 'text-blue-600 font-medium' : ''
              }`}
            >
              Home
            </Link>
            <Link
              to="/favorites"
              className={`text-gray-700 hover:text-blue-600 ${
                isActive('/favorites') ? 'text-blue-600 font-medium' : ''
              }`}
            >
              Favorites ({favoriteCount})
            </Link>
          </nav>

          {/* Mobile Menu */}
          <button className="md:hidden">
            <svg className="w-6 h-6" fill="none" stroke="currentColor">
              {/* Menu icon */}
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
```

### LoadingSpinner

**Location**: `src/components/LoadingSpinner.tsx`

A reusable loading spinner component with multiple size variants.

#### Props

```typescript
interface LoadingSpinnerProps {
  size?: 'small' | 'medium' | 'large';
  className?: string;
  message?: string;
}
```

#### Default Props

```typescript
LoadingSpinner.defaultProps = {
  size: 'medium',
  className: '',
  message: undefined,
};
```

#### Size Variants

- `small`: 16px × 16px
- `medium`: 24px × 24px (default)
- `large`: 32px × 32px

#### Usage Examples

```typescript
// Basic usage
<LoadingSpinner />

// With custom size
<LoadingSpinner size="large" />

// With message
<LoadingSpinner message="Loading Pokemon data..." />

// With custom styling
<LoadingSpinner className="mx-auto" size="small" />
```

#### Implementation

```typescript
/**
 * LoadingSpinner Component
 * Reusable loading indicator with size variants and optional message
 */

import React from 'react';

interface LoadingSpinnerProps {
  size?: 'small' | 'medium' | 'large';
  className?: string;
  message?: string;
}

export function LoadingSpinner({
  size = 'medium',
  className = '',
  message
}: LoadingSpinnerProps) {
  const sizeClasses = {
    small: 'w-4 h-4',
    medium: 'w-6 h-6',
    large: 'w-8 h-8',
  };

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div
        className={`
          animate-spin rounded-full border-2 border-gray-300
          border-t-blue-600 ${sizeClasses[size]}
        `}
      />
      {message && (
        <p className="mt-2 text-sm text-gray-600">{message}</p>
      )}
    </div>
  );
}
```

## Pokemon Components

### PokemonCard

**Location**: `src/components/PokemonCard.tsx`

Displays a single Pokemon in a card format with image, basic stats, and favorite functionality.

#### Props

```typescript
interface PokemonCardProps {
  pokemon: Pokemon;
  showDetails?: boolean;
  className?: string;
}
```

#### Props Description

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `pokemon` | `Pokemon` | Required | Pokemon data object |
| `showDetails` | `boolean` | `true` | Whether to show stats and details button |
| `className` | `string` | `''` | Additional CSS classes |

#### Features

- Pokemon image with lazy loading
- Type badges with color coding
- Basic stats display (HP, Attack, Defense, Speed)
- Favorite toggle functionality
- Link to detail page
- Responsive design
- Loading skeleton state

#### Usage Examples

```typescript
// Basic usage
<PokemonCard pokemon={bulbasaur} />

// Minimal card (no details)
<PokemonCard
  pokemon={pikachu}
  showDetails={false}
/>

// With custom styling
<PokemonCard
  pokemon={charizard}
  className="shadow-lg transform hover:scale-105"
/>
```

#### Type Color Mapping

```typescript
const typeColors = {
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
```

#### Implementation Details

```typescript
/**
 * PokemonCard Component
 * Displays a single Pokemon in a card format with favorite functionality
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { useFavorites } from '@/contexts';
import { Pokemon } from '@/types';
import { useExtendedPokemon } from '@/hooks';

interface PokemonCardProps {
  pokemon: Pokemon;
  showDetails?: boolean;
  className?: string;
}

export function PokemonCard({
  pokemon,
  showDetails = true,
  className = ''
}: PokemonCardProps) {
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

  const getImageUrl = (pokemon: Pokemon): string => {
    if (extendedPokemon?.image) {
      return extendedPokemon.image;
    }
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
    <div className={`bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 ${className}`}>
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
          onClick={handleFavoriteClick}
          className="absolute top-2 right-2 p-2 rounded-full bg-white shadow-md hover:shadow-lg transition-all duration-200"
          aria-label={isFavorite(pokemon.id) ? 'Remove from favorites' : 'Add to favorites'}
        >
          <svg
            className={`w-5 h-5 ${isFavorite(pokemon.id) ? 'text-red-500 fill-current' : 'text-gray-400'}`}
            viewBox="0 0 20 20"
            fill={isFavorite(pokemon.id) ? 'currentColor' : 'none'}
            stroke="currentColor"
          >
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
        <h3 className="text-xl font-bold text-gray-800 capitalize mb-2">
          {pokemon.name}
        </h3>

        {/* Pokemon Types */}
        {extendedPokemon?.types && extendedPokemon.types.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {extendedPokemon.types.map((type, index) => (
              <span
                key={index}
                className={`${getTypeColor(type.type.name)} text-white px-3 py-1 rounded-full text-xs font-semibold capitalize`}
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
```

### PokemonList

**Location**: `src/components/PokemonList.tsx`

Displays a grid of Pokemon cards with pagination, filtering, and search capabilities.

#### Props

```typescript
interface PokemonListProps {
  limit?: number;
  showPagination?: boolean;
  className?: string;
}
```

#### Props Description

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `limit` | `number` | `20` | Number of Pokemon per page |
| `showPagination` | `boolean` | `true` | Whether to show pagination controls |
| `className` | `string` | `''` | Additional CSS classes |

#### Features

- Paginated Pokemon display
- Real-time search with debouncing
- Type-based filtering
- Sorting by ID, name, weight, or height
- Active filter display
- Responsive grid layout
- Loading and error states
- Infinite scroll support (via separate hook)

#### Usage Examples

```typescript
// Default configuration
<PokemonList />

// Custom page size
<PokemonList limit={50} />

// Grid without pagination (for special pages)
<PokemonList showPagination={false} limit={100} />

// With custom styling
<PokemonList className="gap-4" limit={10} />
```

#### Filter Integration

```typescript
// The component automatically integrates with Pokemon context
const { filters, setFilters, resetFilters } = usePokemonFilters();

// Available filters:
// - filters.search: Search query string
// - filters.type: Pokemon type filter
// - filters.sortBy: Sort criteria ('id' | 'name' | 'weight' | 'height')
// - filters.sortOrder: Sort order ('asc' | 'desc')
```

#### Implementation Structure

```typescript
/**
 * PokemonList Component
 * Displays a grid of Pokemon cards with pagination and filtering
 */

import React from 'react';
import { PokemonCard } from './PokemonCard';
import { usePokemonList, usePokemonTypes } from '@/hooks';
import { usePokemonFilters } from '@/contexts';

export function PokemonList({
  limit = 20,
  showPagination = true,
  className = ''
}: PokemonListProps) {
  const [currentPage, setCurrentPage] = React.useState(0);
  const { filters, setFilters, resetFilters } = usePokemonFilters();

  // Fetch Pokemon data
  const { data, isLoading, error, isFetching } = usePokemonList(currentPage, limit);

  // Fetch Pokemon types for filtering
  const { data: types, isLoading: typesLoading } = usePokemonTypes();

  // Event handlers
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters({ search: e.target.value });
    setCurrentPage(0);
  };

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilters({ type: e.target.value });
    setCurrentPage(0);
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const [sortBy, sortOrder] = e.target.value.split('-');
    setFilters({ sortBy, sortOrder });
  };

  // Render logic with loading/error states
  // ... (full implementation in actual file)
}
```

### PokemonDetail

**Location**: `src/components/PokemonDetail.tsx`

Displays comprehensive information about a single Pokemon including stats, abilities, evolution chain, and more.

#### Props

```typescript
interface PokemonDetailProps {
  pokemonId: number | string;
  className?: string;
}
```

#### Props Description

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `pokemonId` | `number \| string` | Required | Pokemon ID or name |
| `className` | `string` | `''` | Additional CSS classes |

#### Features

- Complete Pokemon information display
- Evolution chain visualization
- Stat bars with visual indicators
- Type effectiveness display
- Ability descriptions
- Sprite gallery
- Related Pokemon suggestions

#### Usage Example

```typescript
<PokemonDetail pokemonId={25} />
<PokemonDetail pokemonId="pikachu" className="max-w-4xl mx-auto" />
```

#### Implementation Structure

```typescript
/**
 * PokemonDetail Component
 * Displays comprehensive Pokemon information
 */

import React from 'react';
import { useParams } from 'react-router-dom';
import { useExtendedPokemon, usePokemonSpecies, useEvolutionChain } from '@/hooks';
import { useSelectedPokemon, useFavorites } from '@/contexts';

export function PokemonDetail({ pokemonId, className = '' }: PokemonDetailProps) {
  const { setSelectedPokemon } = useSelectedPokemon();
  const { isFavorite, toggleFavorite } = useFavorites();

  // Fetch comprehensive Pokemon data
  const { data: pokemon, isLoading } = useExtendedPokemon(pokemonId);
  const { data: species } = usePokemonSpecies(pokemonId);
  const { data: evolutionChain } = useEvolutionChain(species?.evolution_chain?.url?.split('/').pop());

  // Update selected Pokemon in context
  React.useEffect(() => {
    if (pokemon) {
      setSelectedPokemon(pokemon);
    }
  }, [pokemon, setSelectedPokemon]);

  // Render detailed Pokemon information
  // ... (full implementation with stats, abilities, evolution, etc.)
}
```

## Page Components

### HomePage

**Location**: `src/pages/HomePage.tsx`

The main landing page featuring Pokemon list with advanced filtering capabilities.

#### Features

- Hero section with app introduction
- Feature highlights
- Interactive Pokemon list
- Search and filtering
- Responsive design

#### Usage

```typescript
import HomePage from '@/pages/HomePage';

// Router configuration
<Route path="/" element={<HomePage />} />
```

### PokemonDetailPage

**Location**: `src/pages/PokemonDetailPage.tsx`

Dedicated page for viewing detailed Pokemon information.

#### Props

```typescript
interface PokemonDetailPageProps {
  // Uses route params for Pokemon ID
}
```

#### Features

- Route-based Pokemon identification
- Breadcrumb navigation
- Complete Pokemon details
- Related Pokemon suggestions
- Mobile-responsive layout

#### Implementation

```typescript
/**
 * PokemonDetailPage Component
 * Page wrapper for PokemonDetail component with routing
 */

import React from 'react';
import { useParams, Link } from 'react-router-dom';
import PokemonDetail from '@/components/PokemonDetail';

export default function PokemonDetailPage() {
  const { id } = useParams<{ id: string }>();

  if (!id) {
    return <div>Pokemon not found</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb Navigation */}
      <nav className="mb-6">
        <Link to="/" className="text-blue-600 hover:text-blue-800">
          ← Back to Pokemon List
        </Link>
      </nav>

      {/* Pokemon Details */}
      <PokemonDetail pokemonId={id} />
    </div>
  );
}
```

### FavoritesPage

**Location**: `src/pages/FavoritesPage.tsx`

Displays user's favorite Pokemon collection.

#### Features

- Grid of favorite Pokemon
- Empty state when no favorites
- Quick removal from favorites
- Persistent storage integration

#### Usage

```typescript
import FavoritesPage from '@/pages/FavoritesPage';

// Router configuration
<Route path="/favorites" element={<FavoritesPage />} />
```

### NotFoundPage

**Location**: `src/pages/NotFoundPage.tsx`

Custom 404 error page with navigation options.

#### Features

- User-friendly error message
- Navigation links to main pages
- Search functionality
- Responsive design

## Component Architecture

### Component Hierarchy

```
App
├── QueryClientProvider
├── PokemonProvider
├── Router
    ├── Header
    ├── Routes
    │   ├── HomePage
    │   │   ├── PokemonList
    │   │   │   ├── PokemonCard (multiple)
    │   │   │   └── LoadingSpinner
    │   │   └── LoadingSpinner
    │   ├── PokemonDetailPage
    │   │   ├── PokemonDetail
    │   │   │   ├── LoadingSpinner
    │   │   │   └── EvolutionChain
    │   │   └── LoadingSpinner
    │   ├── FavoritesPage
    │   │   ├── PokemonCard (multiple)
    │   │   └── LoadingSpinner
    │   └── NotFoundPage
    └── Footer
```

### Data Flow Patterns

1. **Props Down, Events Up**: Parent components pass data via props, children emit events via callbacks
2. **Context Integration**: Components access global state via React Context hooks
3. **Custom Hooks**: Business logic abstracted into reusable hooks
4. **Error Boundaries**: Components wrapped in error boundaries for graceful error handling

### State Management

```typescript
// Local component state
const [localState, setLocalState] = useState(initialValue);

// Context state (global)
const { state, actions } = usePokemon();

// Server state (React Query)
const { data, isLoading, error } = usePokemonList();

// Derived state (computed)
const filteredData = useMemo(() =>
  data?.filter(filterFunction),
  [data, filterFunction]
);
```

## Best Practices

### 1. Component Design

```typescript
// ✅ Good: Clear props with TypeScript interfaces
interface PokemonCardProps {
  pokemon: Pokemon;
  showDetails?: boolean;
  className?: string;
}

export function PokemonCard({
  pokemon,
  showDetails = true,
  className = ''
}: PokemonCardProps) {
  // Component implementation
}

// ❌ Bad: Unclear props, no TypeScript
export function PokemonCard(props) {
  // Hard to understand what props are expected
}
```

### 2. Error Handling

```typescript
// ✅ Good: Proper error boundaries
function PokemonList() {
  const { data, isLoading, error } = usePokemonList();

  if (error) {
    return <ErrorMessage error={error} />;
  }

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return <PokemonGrid data={data} />;
}

// ❌ Bad: No error handling
function PokemonList() {
  const { data } = usePokemonList();
  return <PokemonGrid data={data} />;
}
```

### 3. Performance Optimization

```typescript
// ✅ Good: Memoize expensive computations
const filteredPokemon = useMemo(() => {
  return pokemonList.filter(filterLogic);
}, [pokemonList, filters]);

// ✅ Good: Memoize event handlers
const handleFavoriteClick = useCallback((pokemonId: number) => {
  toggleFavorite(pokemonId);
}, [toggleFavorite]);

// ❌ Bad: Recreates functions on every render
const handleFavoriteClick = () => {
  toggleFavorite(pokemon.id);
};
```

### 4. Accessibility

```typescript
// ✅ Good: Proper semantic HTML and ARIA
<button
  onClick={handleFavoriteClick}
  aria-label={isFavorite(pokemon.id) ? 'Remove from favorites' : 'Add to favorites'}
  className="favorite-button"
>
  <HeartIcon filled={isFavorite(pokemon.id)} />
</button>

// ✅ Good: Proper form labels
<label htmlFor="search-input">Search Pokemon</label>
<input
  id="search-input"
  type="text"
  value={searchQuery}
  onChange={handleSearchChange}
  aria-describedby="search-help"
/>
<div id="search-help">Enter Pokemon name to search</div>
```

### 5. Styling Patterns

```typescript
// ✅ Good: Consistent styling with Tailwind classes
<div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200">
  <div className="p-4">
    <h3 className="text-xl font-bold text-gray-800 mb-2">
      {pokemon.name}
    </h3>
  </div>
</div>

// ✅ Good: Conditional styling
<button
  className={`
    px-4 py-2 rounded-lg font-medium transition-colors
    ${isFavorite
      ? 'bg-red-500 text-white hover:bg-red-600'
      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
    }
  `}
>
  {isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
</button>
```

### 6. Testing Considerations

```typescript
// ✅ Good: Testable component structure
export function PokemonCard({ pokemon, showDetails = true, className = '' }: PokemonCardProps) {
  // Clear props make testing easy
  // Component logic is separated from side effects
}

// Test example:
test('renders Pokemon name and ID', () => {
  const mockPokemon = { id: 25, name: 'pikachu' };
  render(<PokemonCard pokemon={mockPokemon} />);

  expect(screen.getByText('pikachu')).toBeInTheDocument();
  expect(screen.getByText('#025')).toBeInTheDocument();
});
```

### 7. Responsive Design

```typescript
// ✅ Good: Mobile-first responsive grid
<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
  {pokemonList.map(pokemon => (
    <PokemonCard key={pokemon.id} pokemon={pokemon} />
  ))}
</div>

// ✅ Good: Responsive typography
<h1 className="text-2xl md:text-3xl lg:text-4xl font-bold">
  Pokemon Details
</h1>
```

This comprehensive component documentation provides all the necessary information for developers to understand, use, and extend the Pokédex application components effectively.