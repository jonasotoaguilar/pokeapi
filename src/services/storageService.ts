/**
 * Local storage service for caching and persistence
 * Follows clean architecture with proper error handling
 */

import {
  type AppSettings,
  type PokemonDetails,
  type PokemonFilterState,
  STORAGE_KEYS,
} from '@/types';

class StorageService {
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
  private readonly FAVORITES_CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

  /**
   * Get data from localStorage with error handling
   */
  private getFromStorage<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key);
      if (item === null) return null;

      return JSON.parse(item) as T;
    } catch (error) {
      console.error(`[Storage] Error reading ${key}:`, error);
      return null;
    }
  }

  /**
   * Set data in localStorage with error handling
   */
  private setToStorage<T>(key: string, data: T): boolean {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error(`[Storage] Error writing ${key}:`, error);
      return false;
    }
  }

  /**
   * Remove data from localStorage
   */
  private removeFromStorage(key: string): boolean {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`[Storage] Error removing ${key}:`, error);
      return false;
    }
  }

  /**
   * Check if cached data is still valid
   */
  private isCacheValid(timestamp: number, duration: number): boolean {
    return Date.now() - timestamp < duration;
  }

  /**
   * Get cached Pokemon details
   */
  getCachedPokemonDetails(pokemonId: number): PokemonDetails | null {
    const key = `pokemon_details_${pokemonId}`;
    const cached = this.getFromStorage<{ data: PokemonDetails; timestamp: number }>(key);

    if (!cached) return null;

    if (!this.isCacheValid(cached.timestamp, this.CACHE_DURATION)) {
      this.removeFromStorage(key);
      return null;
    }

    return cached.data;
  }

  /**
   * Cache Pokemon details
   */
  setCachedPokemonDetails(pokemonId: number, details: PokemonDetails): void {
    const key = `pokemon_details_${pokemonId}`;
    this.setToStorage(key, {
      data: details,
      timestamp: Date.now(),
    });
  }

  /**
   * Get cached Pokemon list
   */
  getCachedPokemonList<T>(): { data: T; timestamp: number } | null {
    const key = 'pokemon_list_cache';
    return this.getFromStorage<{ data: T; timestamp: number }>(key);
  }

  /**
   * Cache Pokemon list
   */
  setCachedPokemonList<T>(data: T): void {
    const key = 'pokemon_list_cache';
    this.setToStorage(key, {
      data,
      timestamp: Date.now(),
    });
  }

  /**
   * Get favorites from localStorage
   */
  getFavorites(): number[] {
    const cached = this.getFromStorage<{
      favorites: number[];
      timestamp: number;
    }>(STORAGE_KEYS.FAVORITES);

    if (!cached) return [];

    if (!this.isCacheValid(cached.timestamp, this.FAVORITES_CACHE_DURATION)) {
      // Don't expire favorites, just update timestamp
      this.setFavorites(cached.favorites);
    }

    return cached.favorites;
  }

  /**
   * Save favorites to localStorage
   */
  setFavorites(favorites: number[]): void {
    this.setToStorage(STORAGE_KEYS.FAVORITES, {
      favorites,
      timestamp: Date.now(),
    });
  }

  /**
   * Add Pokemon to favorites
   */
  addToFavorites(pokemonId: number): void {
    const favorites = this.getFavorites();
    if (!favorites.includes(pokemonId)) {
      favorites.push(pokemonId);
      this.setFavorites(favorites);
    }
  }

  /**
   * Remove Pokemon from favorites
   */
  removeFromFavorites(pokemonId: number): void {
    const favorites = this.getFavorites();
    const index = favorites.indexOf(pokemonId);
    if (index > -1) {
      favorites.splice(index, 1);
      this.setFavorites(favorites);
    }
  }

  /**
   * Check if Pokemon is in favorites
   */
  isFavorite(pokemonId: number): boolean {
    return this.getFavorites().includes(pokemonId);
  }

  /**
   * Get filter state from localStorage
   */
  getFilterState(): PokemonFilterState | null {
    return this.getFromStorage<PokemonFilterState>(STORAGE_KEYS.FILTER_STATE);
  }

  /**
   * Save filter state to localStorage
   */
  setFilterState(filterState: PokemonFilterState): void {
    this.setToStorage(STORAGE_KEYS.FILTER_STATE, filterState);
  }

  /**
   * Get search history
   */
  getSearchHistory(limit: number = 10): string[] {
    const history = this.getFromStorage<string[]>('search_history') || [];
    return history.slice(0, limit);
  }

  /**
   * Add search term to history
   */
  addToSearchHistory(term: string): void {
    if (!term.trim()) return;

    const history = this.getSearchHistory(50); // Get more for manipulation
    const filtered = history.filter((item) => item.toLowerCase() !== term.toLowerCase());
    filtered.unshift(term.trim());

    // Keep only recent searches
    const limited = filtered.slice(0, 20);
    this.setToStorage('search_history', limited);
  }

  /**
   * Clear search history
   */
  clearSearchHistory(): void {
    this.removeFromStorage('search_history');
  }

  /**
   * Get recently viewed Pokemon
   */
  getRecentlyViewed(limit: number = 5): number[] {
    const recent = this.getFromStorage<number[]>('recently_viewed') || [];
    return recent.slice(0, limit);
  }

  /**
   * Add Pokemon to recently viewed
   */
  addToRecentlyViewed(pokemonId: number): void {
    const recent = this.getRecentlyViewed(20); // Get more for manipulation
    const filtered = recent.filter((id) => id !== pokemonId);
    filtered.unshift(pokemonId);

    // Keep only recent ones
    const limited = filtered.slice(0, 10);
    this.setToStorage('recently_viewed', limited);
  }

  /**
   * Clear recently viewed
   */
  clearRecentlyViewed(): void {
    this.removeFromStorage('recently_viewed');
  }

  /**
   * Get app settings
   */
  getSettings(): AppSettings {
    return this.getFromStorage<AppSettings>('app_settings') || {};
  }

  /**
   * Save app settings
   */
  setSettings(settings: Partial<AppSettings>): void {
    const currentSettings = this.getSettings();
    const updatedSettings = { ...currentSettings, ...settings };
    this.setToStorage('app_settings', updatedSettings);
  }

  /**
   * Clear all cached data (except favorites and settings)
   */
  clearCache(): void {
    const keysToKeep = [
      STORAGE_KEYS.FAVORITES,
      STORAGE_KEYS.FILTER_STATE,
      'app_settings',
      'search_history',
      'recently_viewed',
    ];

    // Get all localStorage keys
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && !keysToKeep.includes(key)) {
        this.removeFromStorage(key);
      }
    }
  }

  /**
   * Get storage usage statistics
   */
  getStorageStats(): { used: number; available: number; percentage: number } {
    let used = 0;

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) {
        const value = localStorage.getItem(key);
        if (value) {
          used += value.length + key.length;
        }
      }
    }

    // Rough estimation of localStorage limit (usually 5-10MB)
    const estimated = 5 * 1024 * 1024; // 5MB

    return {
      used,
      available: Math.max(0, estimated - used),
      percentage: Math.min(100, (used / estimated) * 100),
    };
  }

  /**
   * Export user data for backup
   */
  exportUserData(): string {
    const userData = {
      favorites: this.getFavorites(),
      filterState: this.getFilterState(),
      settings: this.getSettings(),
      searchHistory: this.getSearchHistory(),
      recentlyViewed: this.getRecentlyViewed(),
      exportDate: new Date().toISOString(),
    };

    return JSON.stringify(userData, null, 2);
  }

  /**
   * Import user data from backup
   */
  importUserData(jsonData: string): boolean {
    try {
      const userData = JSON.parse(jsonData);

      if (userData.favorites && Array.isArray(userData.favorites)) {
        this.setFavorites(userData.favorites);
      }
      if (userData.filterState) {
        this.setFilterState(userData.filterState);
      }
      if (userData.settings) {
        this.setSettings(userData.settings);
      }
      if (userData.searchHistory && Array.isArray(userData.searchHistory)) {
        this.setToStorage('search_history', userData.searchHistory);
      }
      if (userData.recentlyViewed && Array.isArray(userData.recentlyViewed)) {
        this.setToStorage('recently_viewed', userData.recentlyViewed);
      }

      return true;
    } catch (error) {
      console.error('[Storage] Error importing user data:', error);
      return false;
    }
  }
}

// Create singleton instance
export const storageService = new StorageService();
export default storageService;
