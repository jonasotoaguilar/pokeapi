// Cache Strategy Implementation for Pokemon API

export interface CacheConfig {
  ttl: number; // Time to live in seconds
  maxSize: number; // Maximum size in bytes
  strategy: 'memory' | 'localStorage' | 'indexedDB';
}

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
  key: string;
  size: number;
}

export class PokemonCacheManager {
  private memoryCache = new Map<string, CacheEntry<unknown>>();
  private readonly MAX_MEMORY_SIZE = 50 * 1024 * 1024; // 50MB
  private currentMemorySize = 0;

  // Cache TTL configurations (in seconds)
  private readonly CACHE_TTL = {
    // Static data - changes rarely
    TYPES: 24 * 60 * 60, // 24 hours
    ABILITIES: 24 * 60 * 60,
    STATS: 24 * 60 * 60,
    EVOLUTION_CHAINS: 24 * 60 * 60,

    // Dynamic data - may change
    POKEMON_DETAILS: 60 * 60, // 1 hour
    SPECIES_DATA: 60 * 60,
    MOVE_DATA: 60 * 60,

    // User data - persist until cleared
    USER_FAVORITES: Infinity,
    USER_TEAMS: Infinity,
    USER_PREFERENCES: Infinity,

    // Search results - shorter TTL
    SEARCH_RESULTS: 5 * 60, // 5 minutes
    FILTERED_LISTS: 10 * 60, // 10 minutes
  };

  // Cache key generators
  generateKey(type: string, identifier: string | number): string {
    return `${type}:${identifier}`;
  }

  // Memory cache methods
  set<T>(key: string, data: T, ttl?: number): void {
    const size = this.calculateSize(data);

    // Check if we need to evict entries
    if (this.currentMemorySize + size > this.MAX_MEMORY_SIZE) {
      this.evictLeastRecentlyUsed(size);
    }

    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      ttl: ttl || this.getDefaultTTL(key),
      key,
      size,
    };

    this.memoryCache.set(key, entry);
    this.currentMemorySize += size;
  }

  get<T>(key: string): T | null {
    const entry = this.memoryCache.get(key);

    if (!entry) {
      return null;
    }

    // Check if entry has expired
    if (this.isExpired(entry)) {
      this.delete(key);
      return null;
    }

    // Update access time for LRU
    const updatedEntry = { ...entry, timestamp: Date.now() };
    this.memoryCache.set(key, updatedEntry);

    return entry.data as T;
  }

  delete(key: string): boolean {
    const entry = this.memoryCache.get(key);
    if (entry) {
      this.currentMemorySize -= entry.size;
      return this.memoryCache.delete(key);
    }
    return false;
  }

  clear(): void {
    this.memoryCache.clear();
    this.currentMemorySize = 0;
  }

  // Expiration management
  private isExpired(entry: CacheEntry<unknown>): boolean {
    if (entry.ttl === Infinity) return false;
    return Date.now() - entry.timestamp > entry.ttl * 1000;
  }

  private getDefaultTTL(key: string): number {
    if (key.startsWith('type:')) return this.CACHE_TTL.TYPES;
    if (key.startsWith('ability:')) return this.CACHE_TTL.ABILITIES;
    if (key.startsWith('stat:')) return this.CACHE_TTL.STATS;
    if (key.startsWith('evolution:')) return this.CACHE_TTL.EVOLUTION_CHAINS;
    if (key.startsWith('pokemon:')) return this.CACHE_TTL.POKEMON_DETAILS;
    if (key.startsWith('species:')) return this.CACHE_TTL.SPECIES_DATA;
    if (key.startsWith('move:')) return this.CACHE_TTL.MOVE_DATA;
    if (key.startsWith('search:')) return this.CACHE_TTL.SEARCH_RESULTS;
    if (key.startsWith('filter:')) return this.CACHE_TTL.FILTERED_LISTS;
    return this.CACHE_TTL.POKEMON_DETAILS; // Default
  }

  // LRU Eviction
  private evictLeastRecentlyUsed(requiredSize: number): void {
    const entries = Array.from(this.memoryCache.entries()).sort(
      ([, a], [, b]) => a.timestamp - b.timestamp
    );

    let freedSpace = 0;
    for (const [key, entry] of entries) {
      this.delete(key);
      freedSpace += entry.size;
      if (freedSpace >= requiredSize) break;
    }
  }

  // Size calculation
  private calculateSize(data: unknown): number {
    try {
      return new Blob([JSON.stringify(data)]).size;
    } catch {
      return 1024; // Default 1KB estimate
    }
  }

  // Cache statistics
  getStats(): {
    size: number;
    entries: number;
    hitRate: number;
    memoryUsage: number;
  } {
    return {
      size: this.memoryCache.size,
      entries: this.memoryCache.size,
      hitRate: 0, // Would need to track hits/misses separately
      memoryUsage: this.currentMemorySize,
    };
  }

  // Cleanup expired entries
  cleanup(): void {
    for (const [key, entry] of this.memoryCache.entries()) {
      if (this.isExpired(entry)) {
        this.delete(key);
      }
    }
  }

  // Check if key exists and is valid
  has(key: string): boolean {
    const entry = this.memoryCache.get(key);
    return entry !== undefined && !this.isExpired(entry);
  }

  // Get all keys for a specific pattern
  getKeysByPattern(pattern: RegExp): string[] {
    return Array.from(this.memoryCache.keys()).filter((key) => pattern.test(key));
  }

  // Batch operations
  setBatch<T>(entries: Array<{ key: string; data: T; ttl?: number }>): void {
    for (const { key, data, ttl } of entries) {
      this.set(key, data, ttl);
    }
  }

  getBatch<T>(keys: string[]): Record<string, T | null> {
    const result: Record<string, T | null> = {};
    for (const key of keys) {
      result[key] = this.get<T>(key);
    }
    return result;
  }

  deleteBatch(keys: string[]): number {
    let deleted = 0;
    for (const key of keys) {
      if (this.delete(key)) deleted++;
    }
    return deleted;
  }
}

// LocalStorage Cache Manager
export class LocalStorageCacheManager {
  private readonly prefix = 'pokeapi_cache_';
  private readonly maxStorageSize = 5 * 1024 * 1024; // 5MB

  set<T>(key: string, data: T, ttl?: number): void {
    // Calculate size first to use in cleanup if needed
    const dataSize = this.calculateSize(data);
    
    try {
      const entry: CacheEntry<T> = {
        data,
        timestamp: Date.now(),
        ttl: ttl || 3600, // Default 1 hour
        key,
        size: dataSize,
      };

      // Check if we have enough space before attempting to store
      if (this.getCurrentStorageSize() + entry.size > this.maxStorageSize) {
        this.cleanup(entry.size);
      }

      localStorage.setItem(this.prefix + key, JSON.stringify(entry));
    } catch (error) {
      console.warn('LocalStorage quota exceeded, attempting cleanup:', error);
      this.cleanup(dataSize);
      // Retry once
      try {
        const entry: CacheEntry<T> = {
          data,
          timestamp: Date.now(),
          ttl: ttl || 3600, // Default 1 hour
          key,
          size: dataSize,
        };
        localStorage.setItem(this.prefix + key, JSON.stringify(entry));
      } catch (retryError) {
        console.error('Failed to store in LocalStorage after cleanup:', retryError);
      }
    }
  }

  get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(this.prefix + key);
      if (!item) return null;

      const entry: CacheEntry<T> = JSON.parse(item);

      if (this.isExpired(entry)) {
        this.delete(key);
        return null;
      }

      return entry.data;
    } catch (error) {
      console.error('Error reading from LocalStorage:', error);
      this.delete(key);
      return null;
    }
  }

  delete(key: string): void {
    localStorage.removeItem(this.prefix + key);
  }

  clear(): void {
    const keys = Object.keys(localStorage);
    for (const key of keys) {
      if (key.startsWith(this.prefix)) {
        localStorage.removeItem(key);
      }
    }
  }

  private isExpired(entry: CacheEntry<unknown>): boolean {
    if (entry.ttl === Infinity) return false;
    return Date.now() - entry.timestamp > entry.ttl * 1000;
  }

  private calculateSize(data: unknown): number {
    try {
      return new Blob([JSON.stringify(data)]).size;
    } catch {
      return 1024;
    }
  }

  private getCurrentStorageSize(): number {
    let totalSize = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(this.prefix)) {
        try {
          const item = localStorage.getItem(key);
          if (item) {
            totalSize += new Blob([item]).size;
          }
        } catch {
          // Ignore errors when calculating size
        }
      }
    }
    return totalSize;
  }

  private cleanup(requiredSize: number = 0): void {
    // Remove oldest entries until we have enough space
    const entries: Array<{ key: string; timestamp: number; size: number }> = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(this.prefix)) {
        try {
          const item = localStorage.getItem(key);
          if (!item) {
            localStorage.removeItem(key);
            continue;
          }
          const entry = JSON.parse(item);
          const itemSize = new Blob([item]).size;
          entries.push({
            key: key.replace(this.prefix, ''),
            timestamp: entry.timestamp || 0,
            size: itemSize
          });
        } catch {
          // Remove corrupted entries
          localStorage.removeItem(key);
        }
      }
    }

    // Sort by timestamp (oldest first)
    entries.sort((a, b) => a.timestamp - b.timestamp);

    const currentSize = this.getCurrentStorageSize();
    const targetSize = this.maxStorageSize - requiredSize;
    let freedSpace = 0;

    // Remove entries until we have enough space or reach the target size
    for (const entry of entries) {
      if (currentSize - freedSpace <= targetSize) break;
      
      this.delete(entry.key);
      freedSpace += entry.size;
    }
  }
}

// Factory function for appropriate cache manager
export function createCacheManager(
  type: 'memory' | 'localStorage' | 'indexedDB' = 'memory'
): PokemonCacheManager | LocalStorageCacheManager {
  switch (type) {
    case 'memory':
      return new PokemonCacheManager();
    case 'localStorage':
      return new LocalStorageCacheManager();
    case 'indexedDB':
      console.warn('IndexedDB cache manager not implemented yet, falling back to memory cache');
      return new PokemonCacheManager();
    default:
      return new PokemonCacheManager();
  }
}

// Export singleton instances
export const memoryCache = new PokemonCacheManager();
export const localStorageCache = new LocalStorageCacheManager();
