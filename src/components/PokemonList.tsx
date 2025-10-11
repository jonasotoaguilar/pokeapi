/**
 * PokemonList Component
 * Displays a grid of Pokemon cards with pagination and filtering
 */

import React, { useId } from 'react';
import { usePokemonFilters } from '@/contexts';
import { usePokemonList, usePokemonTypes } from '@/hooks';
import type { Pokemon, PokemonBasic } from '@/types';
import { PokemonCard } from './PokemonCard';

interface PokemonListProps {
  limit?: number;
  showPagination?: boolean;
  className?: string;
}

export function PokemonList({
  limit = 20,
  showPagination = true,
  className = '',
}: PokemonListProps) {
  const [currentPage, setCurrentPage] = React.useState(0);
  const { filters, setFilters, resetFilters } = usePokemonFilters();
  
  // Generate unique IDs for form elements
  const searchId = useId();
  const typeId = useId();
  const sortId = useId();
  const errorIconTitleId = useId();
  const searchIconTitleId = useId();

  // Fetch Pokemon data
  const { data, isLoading, error, isFetching } = usePokemonList(currentPage, limit);

  // Fetch Pokemon types for filtering
  const { data: types, isLoading: typesLoading } = usePokemonTypes();

  // Handle filter changes
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters({ search: e.target.value });
    setCurrentPage(0); // Reset to first page when searching
  };

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilters({ type: e.target.value });
    setCurrentPage(0); // Reset to first page when filtering by type
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const [sortBy, sortOrder] = e.target.value.split('-') as [
      'id' | 'name' | 'weight' | 'height',
      'asc' | 'desc',
    ];
    setFilters({ sortBy, sortOrder });
    setCurrentPage(0); // Reset to first page when sorting
  };

  // Reset page when filters change
  React.useEffect(() => {
    setCurrentPage(0);
  }, [filters.search, filters.type]);

  // Calculate pagination
  const totalPages = data ? Math.ceil(data.total / limit) : 0;
  const hasResults = data && data.data.length > 0;

  // Loading state
  if (isLoading && currentPage === 0) {
    return (
      <div className={`flex flex-col ${className}`}>
        <div className="mb-6 p-6 bg-gray-100 rounded-lg animate-pulse">
          <div className="h-10 bg-gray-300 rounded mb-4"></div>
          <div className="flex gap-4">
            <div className="h-10 bg-gray-300 rounded flex-1"></div>
            <div className="h-10 bg-gray-300 rounded flex-1"></div>
            <div className="h-10 bg-gray-300 rounded flex-1"></div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {Array.from({ length: 20 }).map((_, index) => (
            <div key={`pokemon-skeleton-${Date.now()}-${index}`} className="bg-white rounded-lg shadow-md p-4 animate-pulse">
              <div className="w-full h-40 bg-gray-200 rounded-lg mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className={`text-center py-12 ${className}`}>
        <div className="text-red-500 mb-4">
          <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24" role="img" aria-labelledby={errorIconTitleId}>
            <title id={errorIconTitleId}>Error Icon</title>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">Oops! Something went wrong</h3>
        <p className="text-gray-600 mb-4">Failed to load Pokemon data. Please try again later.</p>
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

  return (
    <div data-testid="pokemon-list" className={`flex flex-col ${className}`}>
      {/* Filters and Search */}
      <div className="mb-6 p-6 bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div>
            <label htmlFor={searchId} className="block text-sm font-medium text-gray-700 mb-2">
              Search Pokemon
            </label>
            <input
              type="text"
              id={searchId}
              value={filters.search}
              onChange={handleSearchChange}
              placeholder="Enter Pokemon name..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Type Filter */}
          <div>
            <label htmlFor={typeId} className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Type
            </label>
            <select
              id={typeId}
              value={filters.type}
              onChange={handleTypeChange}
              disabled={typesLoading}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
            >
              <option value="">All Types</option>
              {types?.map((type: string) => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div>
            <label htmlFor={sortId} className="block text-sm font-medium text-gray-700 mb-2">
              Sort By
            </label>
            <select
              id={sortId}
              value={`${filters.sortBy}-${filters.sortOrder}`}
              onChange={handleSortChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="id-asc">ID (Low to High)</option>
              <option value="id-desc">ID (High to Low)</option>
              <option value="name-asc">Name (A-Z)</option>
              <option value="name-desc">Name (Z-A)</option>
            </select>
          </div>

          {/* Reset Filters */}
          <div className="flex items-end">
            <button
              type="button"
              onClick={resetFilters}
              className="w-full px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* Active Filters Display */}
        {(filters.search || filters.type) && (
          <div className="mt-4 flex flex-wrap gap-2">
            {filters.search && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
                Search: {filters.search}
                <button
                  type="button"
                  onClick={() => setFilters({ search: '' })}
                  className="ml-2 text-blue-600 hover:text-blue-800"
                >
                  ×
                </button>
              </span>
            )}
            {filters.type && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800">
                Type: {filters.type}
                <button
                  type="button"
                  onClick={() => setFilters({ type: '' })}
                  className="ml-2 text-green-600 hover:text-green-800"
                >
                  ×
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Results Summary */}
      {data && (
        <div className="mb-4 text-sm text-gray-600">
          Showing {data.data.length} of {data.total} Pokemon
          {(filters.search || filters.type) && ' (filtered)'}
        </div>
      )}

      {/* Pokemon Grid */}
      {hasResults ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {data.data.map((pokemon: PokemonBasic) => (
            <PokemonCard
              key={pokemon.id}
              pokemon={pokemon}
              className="transform hover:scale-105 transition-transform duration-200"
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg
              className="w-16 h-16 mx-auto"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              role="img"
              aria-labelledby={searchIconTitleId}
            >
              <title id={searchIconTitleId}>Search Icon</title>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No Pokemon found</h3>
          <p className="text-gray-600">
            {filters.search || filters.type
              ? 'Try adjusting your search or filters'
              : 'No Pokemon available at the moment'}
          </p>
        </div>
      )}

      {/* Pagination */}
      {showPagination && hasResults && totalPages > 1 && (
        <div className="mt-8 flex justify-center items-center space-x-2">
          <button
            type="button"
            onClick={() => setCurrentPage((prev) => Math.max(0, prev - 1))}
            disabled={currentPage === 0 || isFetching}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>

          <div className="flex space-x-1">
            {(() => {
              const pages: (number | '...')[] = [];
              const maxVisible = 5;
              
              if (totalPages <= maxVisible) {
                // Si hay menos páginas que el máximo visible, mostrar todas
                for (let i = 0; i < totalPages; i++) {
                  pages.push(i);
                }
              } else {
                // Siempre mostrar la primera página
                pages.push(0);
                
                // Si estamos en las primeras páginas
                if (currentPage < 3) {
                  // Mostrar páginas 1, 2, 3
                  for (let i = 1; i < 3; i++) {
                    if (i < totalPages - 1) pages.push(i);
                  }
                  pages.push('...');
                }
                // Si estamos en las últimas páginas
                else if (currentPage >= totalPages - 3) {
                  pages.push('...');
                  // Mostrar las 3 páginas antes de la última
                  for (let i = totalPages - 3; i < totalPages - 1; i++) {
                    if (i > 0) pages.push(i);
                  }
                }
                // Si estamos en el medio
                else {
                  pages.push('...');
                  // Mostrar 2 páginas antes y 2 después de la actual
                  for (let i = currentPage - 1; i <= currentPage + 1; i++) {
                    if (i > 0 && i < totalPages - 1) pages.push(i);
                  }
                  pages.push('...');
                }
                
                // Siempre mostrar la última página
                if (totalPages > 1) {
                  pages.push(totalPages - 1);
                }
              }
              
              return pages.map((page, index) => {
                if (page === '...') {
                  return (
                    <span key={`ellipsis-${index}`} className="w-10 h-10 flex items-center justify-center text-gray-500">
                      ...
                    </span>
                  );
                }
                
                return (
                  <button
                    type="button"
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    disabled={isFetching}
                    className={`w-10 h-10 rounded-lg border ${
                      currentPage === page
                        ? 'bg-blue-500 text-white border-blue-500'
                        : 'bg-white border-gray-300 hover:bg-gray-50'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {page + 1}
                  </button>
                );
              });
            })()}
          </div>

          <button
            type="button"
            onClick={() => setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1))}
            disabled={currentPage === totalPages - 1 || isFetching}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}

      {/* Loading overlay for pagination */}
      {isFetching && currentPage > 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-10 flex items-center justify-center z-50">
          <div className="bg-white p-4 rounded-lg shadow-lg">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PokemonList;
