import {
  calculateBMI,
  formatPokemonName,
  getPokemonTypes,
  searchPokemon,
} from '@/utils/pokemonUtils';
import { mockPokemonListResponse, mockPokemonResponse } from '../fixtures/pokemonData';

describe('Pokemon Utilities', () => {
  describe('formatPokemonName', () => {
    it('should format Pokemon name correctly', () => {
      expect(formatPokemonName('bulbasaur')).toBe('Bulbasaur');
      expect(formatPokemonName('charizard-mega-x')).toBe('Charizard Mega X');
      expect(formatPokemonName('porygon-z')).toBe('Porygon-Z');
      expect(formatPokemonName('ho-oh')).toBe('Ho-Oh');
    });

    it('should handle empty and null inputs', () => {
      expect(formatPokemonName('')).toBe('');
      expect(formatPokemonName(null as any)).toBe('');
      expect(formatPokemonName(undefined as any)).toBe('');
    });

    it('should handle special characters', () => {
      expect(formatPokemonName('mr-mime')).toBe('Mr Mime');
      expect(formatPokemonName('farfetchd')).toBe("Farfetch'd");
      expect(formatPokemonName('sirfetchd')).toBe("Sirfetch'd");
    });
  });

  describe('calculateBMI', () => {
    it('should calculate BMI correctly', () => {
      expect(calculateBMI(69, 7)).toBeCloseTo(1.41, 2);
      expect(calculateBMI(100, 10)).toBe(1.0);
      expect(calculateBMI(50, 5)).toBe(2.0);
    });

    it('should handle edge cases', () => {
      expect(calculateBMI(0, 7)).toBe(0);
      expect(calculateBMI(69, 0)).toBe(Infinity);
      expect(calculateBMI(-10, 7)).toBeCloseTo(-0.2, 2);
    });

    it('should handle invalid inputs', () => {
      expect(calculateBMI(NaN, 7)).toBeNaN();
      expect(calculateBMI(69, NaN)).toBeNaN();
    });
  });

  describe('getPokemonTypes', () => {
    it('should extract types correctly', () => {
      const types = getPokemonTypes(mockPokemonResponse);
      expect(types).toEqual(['grass', 'poison']);
    });

    it('should handle Pokemon with no types', () => {
      const pokemonWithNoTypes = { ...mockPokemonResponse, types: [] };
      const types = getPokemonTypes(pokemonWithNoTypes);
      expect(types).toEqual([]);
    });

    it('should handle Pokemon with single type', () => {
      const pokemonWithSingleType = {
        ...mockPokemonResponse,
        types: [{ type: { name: 'fire', url: 'https://pokeapi.co/api/v2/type/10/' }, slot: 1 }],
      };
      const types = getPokemonTypes(pokemonWithSingleType);
      expect(types).toEqual(['fire']);
    });

    it('should handle invalid input', () => {
      expect(getPokemonTypes(null as any)).toEqual([]);
      expect(getPokemonTypes(undefined as any)).toEqual([]);
    });
  });

  describe('searchPokemon', () => {
    it('should search Pokemon by name', () => {
      const results = searchPokemon(mockPokemonListResponse.results, 'bulbasaur');
      expect(results).toHaveLength(1);
      expect(results[0].name).toBe('bulbasaur');
    });

    it('should perform case-insensitive search', () => {
      const results = searchPokemon(mockPokemonListResponse.results, 'CHARIZARD');
      expect(results).toHaveLength(1);
      expect(results[0].name).toBe('charizard');
    });

    it('should return partial matches', () => {
      const results = searchPokemon(mockPokemonListResponse.results, 'char');
      expect(results).toHaveLength(3);
      expect(results.map((r) => r.name)).toContain('charmander');
      expect(results.map((r) => r.name)).toContain('charmeleon');
      expect(results.map((r) => r.name)).toContain('charizard');
    });

    it('should return empty array for no matches', () => {
      const results = searchPokemon(mockPokemonListResponse.results, 'nonexistent');
      expect(results).toEqual([]);
    });

    it('should handle empty query', () => {
      const results = searchPokemon(mockPokemonListResponse.results, '');
      expect(results).toHaveLength(20); // All results
    });

    it('should handle empty results array', () => {
      const results = searchPokemon([], 'bulbasaur');
      expect(results).toEqual([]);
    });

    it('should handle invalid inputs', () => {
      expect(searchPokemon(null as any, 'bulbasaur')).toEqual([]);
      expect(searchPokemon(undefined as any, 'bulbasaur')).toEqual([]);
      expect(searchPokemon(mockPokemonListResponse.results, null as any)).toEqual([]);
    });
  });
});
