import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type React from 'react';
// vi está disponible globalmente según la configuración de vitest
import { PokemonCard } from '@/components/PokemonCard';
import { mockPokemonResponse } from '../../fixtures/pokemonData';

// Mock Next.js Image component
vi.mock('next/image', () => ({
  __esModule: true,
  default: (props: any) => <img {...props} />,
}));

// Mock the hooks used by PokemonCard
vi.mock('@/contexts', () => ({
  useFavorites: () => ({
    isFavorite: vi.fn(() => false),
    toggleFavorite: vi.fn(),
  }),
}));

vi.mock('@/hooks', () => ({
  useExtendedPokemon: () => ({
    data: {
      image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
      types: [
        { type: { name: 'grass' } },
        { type: { name: 'poison' } },
      ],
      stats: {
        hp: 45,
        attack: 49,
        defense: 49,
        specialAttack: 65,
        specialDefense: 65,
        speed: 45,
      },
    },
    isLoading: false,
  }),
}));

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

describe('PokemonCard', () => {
  let queryClient: QueryClient;
  let user: ReturnType<typeof userEvent.setup>;

  beforeEach(() => {
    queryClient = createTestQueryClient();
    user = userEvent.setup();
  });

  const renderWithProviders = (component: React.ReactElement) => {
    return render(<QueryClientProvider client={queryClient}>{component}</QueryClientProvider>);
  };

  it('should render Pokemon information correctly', () => {
    renderWithProviders(<PokemonCard pokemon={mockPokemonResponse} />);

    expect(screen.getByText('bulbasaur')).toBeInTheDocument();
    expect(screen.getByText('#001')).toBeInTheDocument();
    expect(screen.getByAltText('bulbasaur')).toBeInTheDocument();
    expect(screen.getByText('grass')).toBeInTheDocument();
    expect(screen.getByText('poison')).toBeInTheDocument();
  });

  it('should display Pokemon stats', () => {
    renderWithProviders(<PokemonCard pokemon={mockPokemonResponse} />);

    expect(screen.getByText('HP:')).toBeInTheDocument();
    expect(screen.getByText('45')).toBeInTheDocument();
    expect(screen.getByText('Attack:')).toBeInTheDocument();
    expect(screen.getByText('49')).toBeInTheDocument();
    expect(screen.getByText('Defense:')).toBeInTheDocument();
    expect(screen.getByText('49')).toBeInTheDocument();
    expect(screen.getByText('Speed:')).toBeInTheDocument();
    expect(screen.getByText('45')).toBeInTheDocument();
  });

  it('should have a link to Pokemon details', () => {
    renderWithProviders(<PokemonCard pokemon={mockPokemonResponse} />);

    const detailsLink = screen.getByText('View Details');
    expect(detailsLink).toBeInTheDocument();
    expect(detailsLink.closest('a')).toHaveAttribute('href', '/pokemon/1');
  });

  it('should show loading state when data is loading', () => {
    // Override the mock for this test
    vi.doMock('@/hooks', () => ({
      useExtendedPokemon: () => ({
        data: null,
        isLoading: true,
      }),
    }));

    renderWithProviders(<PokemonCard pokemon={mockPokemonResponse} />);

    // Check for skeleton loading elements
    expect(document.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('should handle favorite toggle', async () => {
    const mockToggleFavorite = vi.fn();
    
    // Override the mock for this test
    vi.doMock('@/contexts', () => ({
      useFavorites: () => ({
        isFavorite: vi.fn(() => false),
        toggleFavorite: mockToggleFavorite,
      }),
    }));

    renderWithProviders(<PokemonCard pokemon={mockPokemonResponse} />);

    const favoriteButton = screen.getByLabelText('Add to favorites');
    await user.click(favoriteButton);

    expect(mockToggleFavorite).toHaveBeenCalledWith(1);
  });

  it('should show favorite indicator when favorited', () => {
    // Override the mock for this test
    vi.doMock('@/contexts', () => ({
      useFavorites: () => ({
        isFavorite: vi.fn(() => true),
        toggleFavorite: vi.fn(),
      }),
    }));

    renderWithProviders(<PokemonCard pokemon={mockPokemonResponse} />);

    const favoriteButton = screen.getByLabelText('Remove from favorites');
    expect(favoriteButton).toBeInTheDocument();
    
    // Check for filled heart icon
    const heartIcon = favoriteButton.querySelector('svg');
    expect(heartIcon).toHaveClass('text-red-500');
    expect(heartIcon).toHaveClass('fill-current');
  });

  it('should apply custom className', () => {
    renderWithProviders(<PokemonCard pokemon={mockPokemonResponse} className="custom-class" />);

    const card = screen.getByTestId('pokemon-card');
    expect(card).toHaveClass('custom-class');
  });

  it('should hide details when showDetails is false', () => {
    renderWithProviders(<PokemonCard pokemon={mockPokemonResponse} showDetails={false} />);

    // Stats should not be visible
    expect(screen.queryByText('HP:')).not.toBeInTheDocument();
    
    // View Details button should not be visible
    expect(screen.queryByText('View Details')).not.toBeInTheDocument();
  });

  it('should be accessible', () => {
    renderWithProviders(<PokemonCard pokemon={mockPokemonResponse} />);

    const favoriteButton = screen.getByLabelText('Add to favorites');
    expect(favoriteButton).toHaveAttribute('type', 'button');
    
    const detailsLink = screen.getByText('View Details');
    expect(detailsLink).toBeInTheDocument();
  });
});
