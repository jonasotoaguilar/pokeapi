// PokéAPI TypeScript Interfaces and Types

export interface NamedAPIResource {
  name: string;
  url: string;
}

export interface Pokemon {
  id: number;
  name: string;
  base_experience: number;
  height: number;
  weight: number;
  order: number;
  is_default: boolean;
  location_area_encounters: string;
  sprites: PokemonSprites;
  abilities: PokemonAbility[];
  forms: PokemonForm[];
  game_indices: GameIndex[];
  held_items: HeldItem[];
  moves: PokemonMove[];
  stats: PokemonStat[];
  types: PokemonType[];
  past_types: PokemonType[];
  species: NamedAPIResource;
}

export interface PokemonBasic {
  id: number;
  name: string;
  url: string;
}

export interface PokemonSprites {
  back_default?: string;
  back_female?: string;
  back_shiny?: string;
  back_shiny_female?: string;
  front_default?: string;
  front_female?: string;
  front_shiny?: string;
  front_shiny_female?: string;
  other?: {
    dream_world?: {
      front_default?: string;
      front_female?: string;
    };
    home?: {
      front_default?: string;
      front_female?: string;
      front_shiny?: string;
      front_shiny_female?: string;
    };
    'official-artwork'?: {
      front_default?: string;
      front_shiny?: string;
    };
  };
}

export interface PokemonAbility {
  is_hidden: boolean;
  slot: number;
  ability: NamedAPIResource;
}

export interface PokemonForm {
  name: string;
  url: string;
  form_name: string;
  form_names: {
    name: string;
    language: NamedAPIResource;
  }[];
  is_default: boolean;
  is_battle_only: boolean;
  is_mega: boolean;
  order: number;
  pokemon: NamedAPIResource;
  sprites: PokemonSprites;
  version_group: NamedAPIResource;
}

export interface GameIndex {
  game_index: number;
  version: NamedAPIResource;
}

export interface HeldItem {
  item: NamedAPIResource;
  version_details: ItemVersionDetail[];
}

export interface ItemVersionDetail {
  rarity: number;
  version: NamedAPIResource;
}

export interface PokemonMove {
  move: NamedAPIResource;
  version_group_details: MoveVersionDetail[];
}

export interface MoveVersionDetail {
  level_learned_at: number;
  move_learn_method: NamedAPIResource;
  version_group: NamedAPIResource;
}

export interface PokemonStat {
  base_stat: number;
  effort: number;
  stat: {
    name: 'hp' | 'attack' | 'defense' | 'special-attack' | 'special-defense' | 'speed';
    url: string;
  };
}

export interface PokemonType {
  slot: number;
  type: {
    name: string;
    url: string;
  };
}

export interface PokemonSpecies {
  id: number;
  name: string;
  order: number;
  gender_rate: number;
  capture_rate: number;
  base_happiness: number;
  is_baby: boolean;
  hatch_counter: number;
  has_gender_differences: boolean;
  forms_switchable: boolean;
  growth_rate: NamedAPIResource;
  pokedex_numbers: PokedexNumber[];
  egg_groups: NamedAPIResource[];
  color: NamedAPIResource;
  shape: NamedAPIResource;
  evolves_from_species?: NamedAPIResource;
  evolution_chain: NamedAPIResource;
  habitat?: NamedAPIResource;
  generation: NamedAPIResource;
  flavor_text_entries: FlavorTextEntry[];
  form_descriptions: Description[];
  genera: Genus[];
  varieties: PokemonSpeciesVariety[];
}

export interface PokedexNumber {
  entry_number: number;
  pokedex: NamedAPIResource;
}

export interface FlavorTextEntry {
  flavor_text: string;
  language: NamedAPIResource;
  version: NamedAPIResource;
}

export interface Description {
  description: string;
  language: NamedAPIResource;
}

export interface Genus {
  genus: string;
  language: NamedAPIResource;
}

export interface PokemonSpeciesVariety {
  is_default: boolean;
  pokemon: NamedAPIResource;
}

export interface EvolutionChain {
  id: number;
  baby_trigger_item?: NamedAPIResource;
  chain: ChainLink;
}

export interface ChainLink {
  is_baby: boolean;
  species: NamedAPIResource;
  evolves_to: ChainLink[];
  evolution_details: EvolutionDetail[];
}

export interface EvolutionDetail {
  item?: NamedAPIResource;
  trigger: NamedAPIResource;
  gender?: number;
  held_item?: NamedAPIResource;
  known_move?: NamedAPIResource;
  known_move_type?: NamedAPIResource;
  location?: NamedAPIResource;
  min_level?: number;
  min_happiness?: number;
  min_beauty?: number;
  min_affection?: number;
  needs_overworld_rain: boolean;
  party_species?: NamedAPIResource;
  party_type?: NamedAPIResource;
  relative_physical_stats?: number;
  time_of_day?: string;
  trade_species?: NamedAPIResource;
  turn_upside_down: boolean;
}

export interface Type {
  id: number;
  name: string;
  damage_relations: TypeRelations;
  game_indices: GameIndex[];
  generation: NamedAPIResource;
  move_damage_class?: NamedAPIResource;
  names: {
    name: string;
    language: NamedAPIResource;
  }[];
  pokemon: TypePokemon[];
  moves: NamedAPIResource[];
}

export interface TypeRelations {
  no_damage_to: NamedAPIResource[];
  half_damage_to: NamedAPIResource[];
  double_damage_to: NamedAPIResource[];
  no_damage_from: NamedAPIResource[];
  half_damage_from: NamedAPIResource[];
  double_damage_from: NamedAPIResource[];
}

export interface TypePokemon {
  slot: number;
  pokemon: NamedAPIResource;
}

export interface Ability {
  id: number;
  name: string;
  is_main_series: boolean;
  generation: NamedAPIResource;
  names: {
    name: string;
    language: NamedAPIResource;
  }[];
  effect_entries: EffectEntry[];
  effect_changes: EffectChange[];
  flavor_text_entries: FlavorTextEntry[];
  pokemon: AbilityPokemon[];
}

export interface EffectEntry {
  effect: string;
  short_effect: string;
  language: NamedAPIResource;
}

export interface EffectChange {
  version_group: NamedAPIResource;
  effect_entries: EffectEntry[];
}

export interface AbilityPokemon {
  is_hidden: boolean;
  slot: number;
  pokemon: NamedAPIResource;
}

export interface Move {
  id: number;
  name: string;
  accuracy?: number;
  effect_chance?: number;
  pp?: number;
  priority: number;
  power?: number;
  contest_type?: NamedAPIResource;
  contest_effect?: NamedAPIResource;
  damage_class?: NamedAPIResource;
  effect_entries: EffectEntry[];
  effect_changes: EffectChange[];
  flavor_text_entries: FlavorTextEntry[];
  generation: NamedAPIResource;
  meta?: MoveMeta;
  names: {
    name: string;
    language: NamedAPIResource;
  }[];
  past_values: PastMoveValue[];
  stat_changes: StatChange[];
  super_contest_effect?: NamedAPIResource;
  target: NamedAPIResource;
  type: NamedAPIResource;
  machines: Machine[];
}

export interface MoveMeta {
  ailment?: NamedAPIResource;
  ailment_chance?: number;
  category?: NamedAPIResource;
  crit_rate?: number;
  drain?: number;
  flinch_chance?: number;
  healing?: number;
  max_hits?: number;
  max_turns?: number;
  min_hits?: number;
  min_turns?: number;
  stat_chance?: number;
}

export interface PastMoveValue {
  accuracy?: number;
  effect_chance?: number;
  power?: number;
  pp?: number;
  type: NamedAPIResource;
  version_group: NamedAPIResource;
}

export interface StatChange {
  change: number;
  stat: NamedAPIResource;
}

export interface Machine {
  machine: NamedAPIResource;
  version_group: NamedAPIResource;
}

export interface Stat {
  id: number;
  name: string;
  game_index: number;
  is_battle_only: boolean;
  affecting_moves: AffectingMoves;
  affecting_natures: AffectingNatures;
  characteristics: NamedAPIResource[];
  move_damage_class?: NamedAPIResource;
  names: {
    name: string;
    language: NamedAPIResource;
  }[];
}

export interface AffectingMoves {
  increase: MoveStatAffect[];
  decrease: MoveStatAffect[];
}

export interface MoveStatAffect {
  change: number;
  move: NamedAPIResource;
}

export interface AffectingNatures {
  increase: NamedAPIResource[];
  decrease: NamedAPIResource[];
}

// API Response Types
export interface APIResourceList<T = NamedAPIResource> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface APIResponse<T> {
  data: T;
  status: number;
  statusText: string;
}

// Extended Types for Application Use
export interface StatRange {
  hp?: number;
  attack?: number;
  defense?: number;
  'special-attack'?: number;
  'special-defense'?: number;
  speed?: number;
}

export interface SearchOptions {
  query?: string;
  types?: string[];
  abilities?: string[];
  minStats?: Partial<StatRange>;
  maxStats?: Partial<StatRange>;
  generation?: number;
  legendary?: boolean;
  mythical?: boolean;
  sortBy?: 'name' | 'id' | 'baseStat' | 'weight' | 'height';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export interface PokemonWithDetails extends Pokemon {
  species: NamedAPIResource;
  evolutionChain?: EvolutionChain;
  typesDetailed?: Type[];
  abilitiesDetailed?: Ability[];
}

export interface CacheStrategy {
  staticData: {
    types: number;
    abilities: number;
    stats: number;
    evolutionChains: number;
  };
  dynamicData: {
    pokemonDetails: number;
    speciesData: number;
    moveData: number;
  };
  userData: {
    favorites: number;
    customTeams: number;
    preferences: number;
  };
}

export interface PaginationConfig {
  pageSize: number;
  prefetchPages: number;
  cacheStrategy: 'memory' | 'localStorage' | 'indexedDB';
  bufferSize: number;
}

export interface PerformanceMetrics {
  apiResponseTime: number;
  cacheHitRate: number;
  searchResponseTime: number;
  memoryUsage: number;
  bundleSize: number;
}

// API Configuration
export const API_ENDPOINTS = {
  BASE_URL: 'https://pokeapi.co/api/v2',
  POKEMON: '/pokemon',
  POKEMON_SPECIES: '/pokemon-species',
  EVOLUTION_CHAIN: '/evolution-chain',
  TYPE: '/type',
  ABILITY: '/ability',
  MOVE: '/move',
  STAT: '/stat',
} as const;

// Storage Keys
export const STORAGE_KEYS = {
  FAVORITES: 'pokemon_favorites',
  FILTER_STATE: 'pokemon_filter_state',
  RECENTLY_VIEWED: 'recently_viewed',
  SEARCH_HISTORY: 'search_history',
  APP_SETTINGS: 'app_settings',
} as const;

// Additional interfaces for the application
export interface PokemonListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: NamedAPIResource[];
}

export interface PaginatedResponse<T = PokemonBasic> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PokemonDetails extends Pokemon {
  // Already includes all Pokemon fields
}

export interface PokemonError {
  message: string;
  code: string;
  details?: unknown;
}

export interface PokemonState {
  selectedPokemon: PokemonDetails | null;
  favorites: number[];
  filter: PokemonFilterState;
  recentlyViewed?: number[];
}

export interface PokemonFilterState {
  type: string;
  search: string;
  sortBy: 'id' | 'name' | 'weight' | 'height';
  sortOrder: 'asc' | 'desc';
}

export interface ExtendedPokemon {
  id: number;
  name: string;
  image: string;
  height?: number;
  weight?: number;
  base_experience?: number;
  stats: {
    hp: number;
    attack: number;
    defense: number;
    specialAttack: number;
    specialDefense: number;
    speed: number;
  };
  abilities: PokemonAbility[] | string[];
  description: string;
  types: PokemonType[];
}

// App Settings Type
export interface AppSettings {
  theme?: 'light' | 'dark' | 'system';
  language?: string;
  pageSize?: number;
  showAdvancedStats?: boolean;
  enableAnimations?: boolean;
  autoSaveFavorites?: boolean;
  cacheImages?: boolean;
  [key: string]: unknown; // Allow additional properties
}
