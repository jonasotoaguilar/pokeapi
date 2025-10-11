/**
 * Pokemon API service layer
 * Handles all HTTP requests to PokeAPI with proper error handling and caching
 */

import axios, { type AxiosError, type AxiosInstance } from 'axios';
import {
  API_ENDPOINTS,
  type EvolutionChain,
  type NamedAPIResource,
  type PaginatedResponse,
  type PaginationParams,
  type Pokemon,
  type PokemonBasic,
  type PokemonDetails,
  type PokemonError,
  type PokemonListResponse,
  type PokemonSpecies,
  type Type,
  type TypePokemon,
} from '@/types';

class PokemonApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_ENDPOINTS.BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor for logging and error handling
    this.api.interceptors.request.use(
      (config) => {
        console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error('[API Request Error]', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => {
        return response;
      },
      (error: AxiosError) => {
        const pokemonError: PokemonError = {
          message: error.message || 'An error occurred while fetching data',
          code: error.code || 'UNKNOWN_ERROR',
          details: error.response?.data,
        };
        console.error('[API Response Error]', pokemonError);
        return Promise.reject(pokemonError);
      }
    );
  }

  /**
   * Fetch a list of Pokemon with pagination
   */
  async getPokemonList(
    params: PaginationParams = { page: 0, limit: 20 }
  ): Promise<PaginatedResponse<PokemonBasic>> {
    try {
      const offset = params.page * params.limit;
      const response = await this.api.get<PokemonListResponse>(API_ENDPOINTS.POKEMON, {
        params: {
          offset,
          limit: params.limit,
        },
      });

      const data = response.data;
      // Transform results to include ID extracted from URL
      const pokemonWithIds: PokemonBasic[] = data.results.map((pokemon: NamedAPIResource) => ({
        id: this.extractIdFromUrl(pokemon.url),
        name: pokemon.name,
        url: pokemon.url,
      }));
      
      return {
        data: pokemonWithIds,
        total: data.count,
        page: params.page,
        limit: params.limit,
        hasNext: data.next !== null,
        hasPrev: data.previous !== null,
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Fetch detailed information about a specific Pokemon
   */
  async getPokemonDetails(nameOrId: string | number): Promise<PokemonDetails> {
    try {
      const response = await this.api.get<PokemonDetails>(`${API_ENDPOINTS.POKEMON}/${nameOrId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Fetch Pokemon species information
   */
  async getPokemonSpecies(nameOrId: string | number): Promise<PokemonSpecies> {
    try {
      const response = await this.api.get<PokemonSpecies>(
        `${API_ENDPOINTS.POKEMON_SPECIES}/${nameOrId}`
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Fetch evolution chain information
   */
  async getEvolutionChain(chainId: number): Promise<EvolutionChain> {
    try {
      const response = await this.api.get<EvolutionChain>(
        `${API_ENDPOINTS.EVOLUTION_CHAIN}/${chainId}`
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Search Pokemon by name (supports partial matching)
   */
  async searchPokemon(query: string, limit: number = 10): Promise<PokemonBasic[]> {
    try {
      // First, get a large list to search through
      const response = await this.api.get<PokemonListResponse>(API_ENDPOINTS.POKEMON, {
        params: {
          offset: 0,
          limit: 1000, // Get a large batch to search
        },
      });

      // Filter results based on query
      const filteredResults = response.data.results
        .filter((pokemon: NamedAPIResource) =>
          pokemon.name.toLowerCase().includes(query.toLowerCase())
        )
        .map((pokemon: NamedAPIResource) => ({
          id: this.extractIdFromUrl(pokemon.url),
          name: pokemon.name,
          url: pokemon.url,
        }));

      // Return limited results
      return filteredResults.slice(0, limit);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get Pokemon by type
   */
  async getPokemonByType(typeName: string): Promise<(NamedAPIResource & { id: number })[]> {
    try {
      const response = await this.api.get<Type>(`${API_ENDPOINTS.TYPE}/${typeName}`);
      const typeData = response.data;

      // Extract Pokemon from the type response
      const pokemonList = typeData.pokemon.map((entry: TypePokemon) => ({
        name: entry.pokemon.name,
        url: entry.pokemon.url,
        id: this.extractIdFromUrl(entry.pokemon.url),
      }));

      return pokemonList;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get multiple Pokemon details in parallel
   */
  async getMultiplePokemonDetails(namesOrIds: (string | number)[]): Promise<PokemonDetails[]> {
    try {
      const promises = namesOrIds.map((nameOrId) => this.getPokemonDetails(nameOrId));
      return await Promise.all(promises);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Extract Pokemon ID from URL
   */
  private extractIdFromUrl(url: string): number {
    const parts = url.split('/');
    return parseInt(parts[parts.length - 2], 10) || 0;
  }

  /**
   * Handle API errors consistently
   */
  private handleError(error: unknown): PokemonError {
    if (error instanceof Error) {
      return {
        message: error.message,
        code: 'API_ERROR',
        details: error,
      };
    }

    if (typeof error === 'object' && error !== null && 'message' in error) {
      return error as PokemonError;
    }

    return {
      message: 'An unknown error occurred',
      code: 'UNKNOWN_ERROR',
      details: error,
    };
  }

  /**
   * Health check method to verify API connectivity
   */
  async healthCheck(): Promise<boolean> {
    try {
      await this.api.get('/pokemon?limit=1');
      return true;
    } catch {
      return false;
    }
  }
}

// Create singleton instance
export const pokemonApi = new PokemonApiService();
export default pokemonApi;
