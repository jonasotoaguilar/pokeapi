// Search and Filtering Algorithms for Pokemon Data

import type { Pokemon, SearchOptions, StatRange } from '../types/pokemon';

export interface SearchResult {
  pokemon: Pokemon;
  score: number;
  matchReasons: string[];
}

export interface SearchIndex {
  nameIndex: Map<string, number[]>;
  typeIndex: Map<string, number[]>;
  abilityIndex: Map<string, number[]>;
  statIndexes: Map<string, number[]>;
}

export class PokemonSearchEngine {
  private pokemonDatabase: Pokemon[] = [];
  private searchIndex: SearchIndex = {
    nameIndex: new Map(),
    typeIndex: new Map(),
    abilityIndex: new Map(),
    statIndexes: new Map(),
  };

  // Initialize the search engine with Pokemon data
  initialize(pokemonData: Pokemon[]): void {
    this.pokemonDatabase = pokemonData;
    this.buildSearchIndex();
  }

  // Build search indexes for efficient searching
  private buildSearchIndex(): void {
    // Clear existing indexes
    this.searchIndex = {
      nameIndex: new Map(),
      typeIndex: new Map(),
      abilityIndex: new Map(),
      statIndexes: new Map(),
    };

    this.pokemonDatabase.forEach((pokemon, index) => {
      // Name index - support partial matching
      const nameWords = pokemon.name.toLowerCase().split(/[-\s]/);
      nameWords.forEach((word) => {
        for (let i = 1; i <= word.length; i++) {
          const prefix = word.substring(0, i);
          if (!this.searchIndex.nameIndex.has(prefix)) {
            this.searchIndex.nameIndex.set(prefix, []);
          }
          const nameIndex = this.searchIndex.nameIndex.get(prefix);
          if (nameIndex) {
            nameIndex.push(index);
          }
        }
      });

      // Type index
      pokemon.types.forEach((typeInfo) => {
        const typeName = typeInfo.type.name.toLowerCase();
        if (!this.searchIndex.typeIndex.has(typeName)) {
          this.searchIndex.typeIndex.set(typeName, []);
        }
        const typeIndex = this.searchIndex.typeIndex.get(typeName);
        if (typeIndex) {
          typeIndex.push(index);
        }
      });

      // Ability index
      pokemon.abilities.forEach((abilityInfo) => {
        const abilityName = abilityInfo.ability.name.toLowerCase();
        if (!this.searchIndex.abilityIndex.has(abilityName)) {
          this.searchIndex.abilityIndex.set(abilityName, []);
        }
        const abilityIndex = this.searchIndex.abilityIndex.get(abilityName);
        if (abilityIndex) {
          abilityIndex.push(index);
        }
      });

      // Stat indexes for range queries
      pokemon.stats.forEach((statInfo) => {
        const statName = statInfo.stat.name.toLowerCase();
        if (!this.searchIndex.statIndexes.has(statName)) {
          this.searchIndex.statIndexes.set(statName, []);
        }
        const statIndex = this.searchIndex.statIndexes.get(statName);
        if (statIndex) {
          statIndex.push(index);
        }
      });
    });

    // Remove duplicates from indexes
    for (const [key, value] of this.searchIndex.nameIndex) {
      this.searchIndex.nameIndex.set(key, [...new Set(value)]);
    }
    for (const [key, value] of this.searchIndex.typeIndex) {
      this.searchIndex.typeIndex.set(key, [...new Set(value)]);
    }
    for (const [key, value] of this.searchIndex.abilityIndex) {
      this.searchIndex.abilityIndex.set(key, [...new Set(value)]);
    }
  }

  // Main search function
  search(options: SearchOptions): SearchResult[] {
    let candidateIndexes: number[] = [];

    // Start with all Pokemon if no filters, otherwise apply filters
    if (
      options.query ||
      options.types?.length ||
      options.abilities?.length ||
      this.hasStatFilters(options.minStats) ||
      this.hasStatFilters(options.maxStats)
    ) {
      candidateIndexes = this.applyFilters(options);
    } else {
      candidateIndexes = this.pokemonDatabase.map((_, index) => index);
    }

    // Score and rank results
    const results: SearchResult[] = candidateIndexes.map((index) => {
      const pokemon = this.pokemonDatabase[index];
      const { score, matchReasons } = this.calculateScore(pokemon, options);
      return { pokemon, score, matchReasons };
    });

    // Sort by score (descending) and apply additional sorting
    results.sort((a, b) => {
      // First by score
      if (b.score !== a.score) {
        return b.score - a.score;
      }

      // Then by specified sort criteria
      if (options.sortBy) {
        return this.secondarySort(a.pokemon, b.pokemon, options.sortBy, options.sortOrder);
      }

      // Default sort by ID
      return a.pokemon.id - b.pokemon.id;
    });

    // Apply pagination
    const offset = options.offset || 0;
    const limit = Math.min(options.limit || 20, results.length - offset);

    return results.slice(offset, offset + limit);
  }

  // Apply filters to get candidate Pokemon
  private applyFilters(options: SearchOptions): number[] {
    let candidateIndexes: Set<number> = new Set();

    // Text search
    if (options.query) {
      const queryResults = this.textSearch(options.query.toLowerCase());
      candidateIndexes = new Set(queryResults);
    }

    // Type filter
    if (options.types?.length) {
      const typeResults = this.typeFilter(options.types);
      candidateIndexes =
        candidateIndexes.size === 0
          ? new Set(typeResults)
          : new Set([...candidateIndexes].filter((x) => typeResults.includes(x)));
    }

    // Ability filter
    if (options.abilities?.length) {
      const abilityResults = this.abilityFilter(options.abilities);
      candidateIndexes =
        candidateIndexes.size === 0
          ? new Set(abilityResults)
          : new Set([...candidateIndexes].filter((x) => abilityResults.includes(x)));
    }

    // Stat filters
    if (this.hasStatFilters(options.minStats) || this.hasStatFilters(options.maxStats)) {
      const statResults = this.statFilter(options.minStats, options.maxStats);
      candidateIndexes =
        candidateIndexes.size === 0
          ? new Set(statResults)
          : new Set([...candidateIndexes].filter((x) => statResults.includes(x)));
    }

    // If no filters applied, return all Pokemon
    if (candidateIndexes.size === 0) {
      return this.pokemonDatabase.map((_, index) => index);
    }

    return Array.from(candidateIndexes);
  }

  // Text search with fuzzy matching
  private textSearch(query: string): number[] {
    const results: number[] = [];
    const queryWords = query.split(/\s+/);

    for (const word of queryWords) {
      const exactMatches = this.searchIndex.nameIndex.get(word.toLowerCase());
      if (exactMatches) {
        results.push(...exactMatches);
      }

      // Fuzzy matching for typos
      const fuzzyMatches = this.fuzzySearch(word.toLowerCase());
      results.push(...fuzzyMatches);
    }

    return [...new Set(results)];
  }

  // Fuzzy search using Levenshtein distance
  private fuzzySearch(query: string, maxDistance: number = 2): number[] {
    const results: number[] = [];
    const processedNames = new Set<string>();

    for (const [indexedWord, indexes] of this.searchIndex.nameIndex) {
      if (processedNames.has(indexedWord)) continue;
      processedNames.add(indexedWord);

      const distance = this.levenshteinDistance(query, indexedWord);
      if (distance <= maxDistance) {
        results.push(...indexes);
      }
    }

    return [...new Set(results)];
  }

  // Calculate Levenshtein distance between two strings
  private levenshteinDistance(str1: string, str2: string): number {
    const matrix: number[][] = [];

    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    return matrix[str2.length][str1.length];
  }

  // Type filtering
  private typeFilter(types: string[]): number[] {
    const results: number[] = [];

    types.forEach((type) => {
      const typeResults = this.searchIndex.typeIndex.get(type.toLowerCase());
      if (typeResults) {
        results.push(...typeResults);
      }
    });

    return [...new Set(results)];
  }

  // Ability filtering
  private abilityFilter(abilities: string[]): number[] {
    const results: number[] = [];

    abilities.forEach((ability) => {
      const abilityResults = this.searchIndex.abilityIndex.get(ability.toLowerCase());
      if (abilityResults) {
        results.push(...abilityResults);
      }
    });

    return [...new Set(results)];
  }

  // Stat filtering
  private statFilter(minStats?: Partial<StatRange>, maxStats?: Partial<StatRange>): number[] {
    const results: number[] = [];

    this.pokemonDatabase.forEach((pokemon, index) => {
      if (this.passesStatFilter(pokemon, minStats, maxStats)) {
        results.push(index);
      }
    });

    return results;
  }

  private passesStatFilter(
    pokemon: Pokemon,
    minStats?: Partial<StatRange>,
    maxStats?: Partial<StatRange>
  ): boolean {
    const statMap = new Map(
      pokemon.stats.map((stat) => [stat.stat.name as keyof StatRange, stat.base_stat])
    );

    // Check minimum stats
    if (minStats) {
      for (const [statName, minValue] of Object.entries(minStats)) {
        const currentStat = statMap.get(statName as keyof StatRange);
        if (currentStat === undefined || currentStat < minValue) {
          return false;
        }
      }
    }

    // Check maximum stats
    if (maxStats) {
      for (const [statName, maxValue] of Object.entries(maxStats)) {
        const currentStat = statMap.get(statName as keyof StatRange);
        if (currentStat === undefined || currentStat > maxValue) {
          return false;
        }
      }
    }

    return true;
  }

  // Calculate relevance score for search results
  private calculateScore(
    pokemon: Pokemon,
    options: SearchOptions
  ): { score: number; matchReasons: string[] } {
    let score = 0;
    const matchReasons: string[] = [];

    // Exact name match gets highest score
    if (options.query && pokemon.name.toLowerCase() === options.query.toLowerCase()) {
      score += 1000;
      matchReasons.push('Exact name match');
    }
    // Partial name match
    else if (options.query && pokemon.name.toLowerCase().includes(options.query.toLowerCase())) {
      score += 500;
      matchReasons.push('Partial name match');
    }

    // Type matches
    if (options.types?.length) {
      const matchingTypes = pokemon.types.filter(
        (typeInfo) => options.types?.includes(typeInfo.type.name.toLowerCase()) || false
      );
      score += matchingTypes.length * 200;
      if (matchingTypes.length > 0) {
        matchReasons.push(`Type match: ${matchingTypes.map((t) => t.type.name).join(', ')}`);
      }
    }

    // Ability matches
    if (options.abilities?.length) {
      const matchingAbilities = pokemon.abilities.filter(
        (abilityInfo) =>
          options.abilities?.includes(abilityInfo.ability.name.toLowerCase()) || false
      );
      score += matchingAbilities.length * 150;
      if (matchingAbilities.length > 0) {
        matchReasons.push(
          `Ability match: ${matchingAbilities.map((a) => a.ability.name).join(', ')}`
        );
      }
    }

    // Base stat total bonus (higher base stats get slight bonus)
    const totalStats = pokemon.stats.reduce((sum, stat) => sum + stat.base_stat, 0);
    score += Math.floor(totalStats / 10);

    // Popular Pokemon bonus (could be based on usage statistics)
    if (pokemon.id <= 151) {
      // Original 151 Pokemon
      score += 50;
      matchReasons.push('Original generation Pokemon');
    }

    return { score, matchReasons };
  }

  // Secondary sorting by various criteria
  private secondarySort(
    a: Pokemon,
    b: Pokemon,
    sortBy: string,
    sortOrder: 'asc' | 'desc' = 'asc'
  ): number {
    let aValue: number;
    let bValue: number;

    switch (sortBy) {
      case 'name':
        aValue = a.name.toLowerCase().charCodeAt(0);
        bValue = b.name.toLowerCase().charCodeAt(0);
        break;
      case 'id':
        aValue = a.id;
        bValue = b.id;
        break;
      case 'baseStat':
        aValue = a.stats.reduce((sum, stat) => sum + stat.base_stat, 0);
        bValue = b.stats.reduce((sum, stat) => sum + stat.base_stat, 0);
        break;
      case 'weight':
        aValue = a.weight;
        bValue = b.weight;
        break;
      case 'height':
        aValue = a.height;
        bValue = b.height;
        break;
      default:
        aValue = a.id;
        bValue = b.id;
    }

    return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
  }

  // Helper method to check if stat filters exist
  private hasStatFilters(stats?: Partial<StatRange>): boolean {
    return stats !== undefined && Object.keys(stats).length > 0;
  }

  // Auto-complete suggestions
  getSuggestions(query: string, limit: number = 10): string[] {
    const suggestions: string[] = [];
    const queryLower = query.toLowerCase();
    const processed = new Set<string>();

    for (const [word] of this.searchIndex.nameIndex) {
      if (processed.has(word) || suggestions.length >= limit) continue;

      if (word.startsWith(queryLower)) {
        suggestions.push(word);
        processed.add(word);
      }
    }

    return suggestions;
  }

  // Advanced search with multiple criteria
  advancedSearch(criteria: {
    name?: string;
    types?: string[];
    abilities?: string[];
    minTotalStats?: number;
    maxTotalStats?: number;
    weightRange?: { min?: number; max?: number };
    heightRange?: { min?: number; max?: number };
    generation?: number;
    legendary?: boolean;
    mythical?: boolean;
  }): SearchResult[] {
    const options: SearchOptions = {
      query: criteria.name,
      types: criteria.types,
      abilities: criteria.abilities,
      sortBy: 'baseStat',
      sortOrder: 'desc',
    };

    // Start with basic search
    let results = this.search(options);

    // Apply additional filters
    if (criteria.minTotalStats || criteria.maxTotalStats) {
      results = results.filter((result) => {
        const totalStats = result.pokemon.stats.reduce((sum, stat) => sum + stat.base_stat, 0);
        if (criteria.minTotalStats && totalStats < criteria.minTotalStats) return false;
        if (criteria.maxTotalStats && totalStats > criteria.maxTotalStats) return false;
        return true;
      });
    }

    if (criteria.weightRange) {
      results = results.filter((result) => {
        if (criteria.weightRange?.min && result.pokemon.weight < criteria.weightRange.min)
          return false;
        if (criteria.weightRange?.max && result.pokemon.weight > criteria.weightRange.max)
          return false;
        return true;
      });
    }

    if (criteria.heightRange) {
      results = results.filter((result) => {
        if (criteria.heightRange?.min && result.pokemon.height < criteria.heightRange.min)
          return false;
        if (criteria.heightRange?.max && result.pokemon.height > criteria.heightRange.max)
          return false;
        return true;
      });
    }

    return results;
  }
}

// Utility functions for search
export const searchUtils = {
  // Create search engine instance
  createEngine: (pokemonData: Pokemon[]) => {
    const engine = new PokemonSearchEngine();
    engine.initialize(pokemonData);
    return engine;
  },

  // Validate search options
  validateOptions: (options: SearchOptions): boolean => {
    if (options.limit && (options.limit < 1 || options.limit > 1000)) return false;
    if (options.offset && options.offset < 0) return false;
    if (options.minStats && !searchUtils.isValidStatRange(options.minStats)) return false;
    if (options.maxStats && !searchUtils.isValidStatRange(options.maxStats)) return false;
    return true;
  },

  // Check if stat range is valid
  isValidStatRange: (stats: Partial<StatRange>): boolean => {
    for (const [, value] of Object.entries(stats)) {
      if (typeof value !== 'number' || value < 0 || value > 255) return false;
    }
    return true;
  },

  // Normalize search query
  normalizeQuery: (query: string): string => {
    return query
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  },
};

export default PokemonSearchEngine;
