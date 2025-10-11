/**
 * Header Component
 * Main navigation header with search and favorites
 */

import type React from 'react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useFavorites, useRecentlyViewed } from '@/contexts';
import { useDebounce, usePokemonSearch } from '@/hooks';

export function Header() {
  const location = useLocation();
  const { favoriteCount } = useFavorites();
  const { getRecentlyViewed } = useRecentlyViewed();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const { data: searchResults, isLoading } = usePokemonSearch(debouncedSearchQuery, showSearch);

  const handleSearchFocus = () => {
    setShowSearch(true);
  };

  const handleSearchBlur = () => {
    // Delay hiding search to allow clicking on results
    setTimeout(() => setShowSearch(false), 200);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Navigate to first search result or search page
      if (searchResults && searchResults.length > 0) {
        window.location.href = `/pokemon/${searchResults[0].id}`;
      }
    }
  };

  const recentlyViewed = getRecentlyViewed();

  const isActiveRoute = (path: string): boolean => {
    return location.pathname === path;
  };

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">P</span>
            </div>
            <span className="text-xl font-bold text-gray-800">Pokédex</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className={`text-gray-600 hover:text-gray-900 transition-colors ${
                isActiveRoute('/') ? 'text-gray-900 font-semibold' : ''
              }`}
            >
              Home
            </Link>
            <Link
              to="/favorites"
              className={`text-gray-600 hover:text-gray-900 transition-colors relative ${
                isActiveRoute('/favorites') ? 'text-gray-900 font-semibold' : ''
              }`}
            >
              Favorites
              {favoriteCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {favoriteCount}
                </span>
              )}
            </Link>
          </nav>

          {/* Search Bar */}
          <div className="hidden md:block relative">
            <form onSubmit={handleSearchSubmit}>
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={handleSearchFocus}
                  onBlur={handleSearchBlur}
                  placeholder="Search Pokémon..."
                  className="w-64 px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  aria-label="Search"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </button>
              </div>
            </form>

            {/* Search Results Dropdown */}
            {showSearch && (searchResults || isLoading) && (
              <div className="absolute top-full mt-2 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-80 overflow-y-auto">
                {isLoading ? (
                  <div className="p-4 text-center text-gray-500">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto"></div>
                  </div>
                ) : searchResults && searchResults.length > 0 ? (
                  <div className="py-2">
                    {searchResults.slice(0, 8).map((pokemon) => (
                      <Link
                        key={pokemon.id}
                        to={`/pokemon/${pokemon.id}`}
                        className="block px-4 py-2 hover:bg-gray-100 transition-colors"
                        onClick={() => {
                          setSearchQuery('');
                          setShowSearch(false);
                        }}
                      >
                        <div className="flex items-center space-x-3">
                          <img
                            src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`}
                            alt={`Sprite of ${pokemon.name}`}
                            className="w-8 h-8"
                          />
                          <div>
                            <div className="font-medium capitalize">{pokemon.name}</div>
                            <div className="text-sm text-gray-500">
                              #{pokemon.id.toString().padStart(3, '0')}
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : searchQuery.length > 0 ? (
                  <div className="p-4 text-center text-gray-500">
                    No Pokémon found for "{searchQuery}"
                  </div>
                ) : null}
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="md:hidden p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            aria-label={showMobileMenu ? "Close menu" : "Open menu"}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              {showMobileMenu ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {showMobileMenu && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <nav className="flex flex-col space-y-4">
              <Link
                to="/"
                className={`text-gray-600 hover:text-gray-900 transition-colors ${
                  isActiveRoute('/') ? 'text-gray-900 font-semibold' : ''
                }`}
                onClick={() => setShowMobileMenu(false)}
              >
                Home
              </Link>
              <Link
                to="/favorites"
                className={`text-gray-600 hover:text-gray-900 transition-colors relative ${
                  isActiveRoute('/favorites') ? 'text-gray-900 font-semibold' : ''
                }`}
                onClick={() => setShowMobileMenu(false)}
              >
                Favorites
                {favoriteCount > 0 && (
                  <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-1">
                    {favoriteCount}
                  </span>
                )}
              </Link>

              {/* Mobile Search */}
              <div className="pt-4 border-t border-gray-200">
                <form onSubmit={handleSearchSubmit}>
                  <div className="relative">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search Pokémon..."
                      className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <button
                      type="submit"
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      aria-label="Search"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                    </button>
                  </div>
                </form>
              </div>

              {/* Recently Viewed */}
              {recentlyViewed.length > 0 && (
                <div className="pt-4 border-t border-gray-200">
                  <h3 className="text-sm font-medium text-gray-600 mb-2">Recently Viewed</h3>
                  <div className="space-y-2">
                    {recentlyViewed.slice(0, 3).map((pokemonId) => (
                      <Link
                        key={pokemonId}
                        to={`/pokemon/${pokemonId}`}
                        className="flex items-center space-x-2 text-sm text-gray-600 hover:text-gray-900"
                        onClick={() => setShowMobileMenu(false)}
                      >
                        <img
                          src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemonId}.png`}
                          alt={`Pokemon #${pokemonId.toString().padStart(3, '0')}`}
                          className="w-6 h-6"
                        />
                        <span>#{pokemonId.toString().padStart(3, '0')}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;
