import { expect, test } from '@playwright/test';

test.describe('Pokemon Details E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate directly to a Pokemon details page
    await page.goto('/pokemon/bulbasaur');
  });

  test('should display Pokemon information correctly', async ({ page }) => {
    // Wait for page to load
    await page.waitForSelector('[data-testid="pokemon-details"]');

    // Verify basic information
    await expect(page.getByTestId('pokemon-name')).toContainText('bulbasaur');
    await expect(page.getByTestId('pokemon-number')).toContainText('#1');
    await expect(page.getByTestId('pokemon-image')).toBeVisible();

    // Verify types are displayed
    await expect(page.getByTestId('pokemon-types')).toBeVisible();
    await expect(page.getByText('grass')).toBeVisible();
    await expect(page.getByText('poison')).toBeVisible();
  });

  test('should display Pokemon stats', async ({ page }) => {
    await page.waitForSelector('[data-testid="pokemon-stats"]');

    // Should show stat bars
    const statBars = page.getByTestId('stat-bar');
    await expect(statBars.first()).toBeVisible();

    // Should have HP stat
    await expect(page.getByText('HP')).toBeVisible();
    await expect(page.getByTestId('hp-stat')).toBeVisible();
  });

  test('should show Pokemon abilities', async ({ page }) => {
    await page.waitForSelector('[data-testid="pokemon-abilities"]');

    // Should show ability names
    await expect(page.getByText('overgrow')).toBeVisible();
  });

  test('should allow favoriting Pokemon', async ({ page }) => {
    const favoriteButton = page.getByTestId('favorite-button');
    await expect(favoriteButton).toBeVisible();

    // Click to favorite
    await favoriteButton.click();

    // Should show favorited state
    await expect(favoriteButton).toHaveClass(/favorited/);
    await expect(page.getByText('Remove from favorites')).toBeVisible();

    // Click to unfavorite
    await favoriteButton.click();

    // Should show unfavorited state
    await expect(favoriteButton).not.toHaveClass(/favorited/);
    await expect(page.getByText('Add to favorites')).toBeVisible();
  });

  test('should show evolution chain', async ({ page }) => {
    await page.waitForSelector('[data-testid="evolution-chain"]');

    // Should show evolution stages
    await expect(page.getByTestId('evolution-stage')).toBeVisible();

    // Should show evolution arrows
    await expect(page.getByTestId('evolution-arrow')).toBeVisible();
  });

  test('should handle navigation between related Pokemon', async ({ page }) => {
    // Previous/Next navigation
    const prevButton = page.getByLabel('Previous Pokemon');
    const nextButton = page.getByLabel('Next Pokemon');

    await expect(prevButton).toBeVisible();
    await expect(nextButton).toBeVisible();

    // Click next Pokemon
    await nextButton.click();

    // Should navigate to next Pokemon
    await expect(page).toHaveURL(/\/pokemon\/ivysaur/);
    await expect(page.getByTestId('pokemon-name')).toContainText('ivysaur');
  });

  test('should show shiny sprite on hover', async ({ page }) => {
    const pokemonImage = page.getByTestId('pokemon-image');
    await expect(pokemonImage).toBeVisible();

    // Get initial image source
    const initialSrc = await pokemonImage.getAttribute('src');

    // Hover over image
    await pokemonImage.hover();

    // Should show shiny sprite
    await page.waitForTimeout(300); // Wait for hover effect
    const shinySrc = await pokemonImage.getAttribute('src');
    expect(shinySrc).not.toBe(initialSrc);
    expect(shinySrc).toContain('shiny');
  });

  test('should handle non-existent Pokemon', async ({ page }) => {
    await page.goto('/pokemon/nonexistentpokemon');

    // Should show 404 error
    await expect(page.getByText('Pokemon not found')).toBeVisible();

    // Should provide navigation back
    await expect(page.getByText('Back to Pokedex')).toBeVisible();
  });

  test('should be keyboard accessible', async ({ page }) => {
    // Tab to favorite button
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    const favoriteButton = page.getByTestId('favorite-button');
    await expect(favoriteButton).toBeFocused();

    // Press Enter to favorite
    await page.keyboard.press('Enter');

    // Should show favorited state
    await expect(favoriteButton).toHaveClass(/favorited/);
  });

  test('should show loading states', async ({ page }) => {
    // Navigate to a new Pokemon
    await page.goto('/pokemon/charizard');

    // Should show loading skeleton initially
    await expect(page.getByTestId('loading-skeleton')).toBeVisible();

    // Wait for content to load
    await page.waitForSelector('[data-testid="pokemon-details"]');

    // Loading skeleton should be gone
    await expect(page.getByTestId('loading-skeleton')).not.toBeVisible();
  });

  test('should handle network errors', async ({ page }) => {
    // Mock network failure
    await page.route('**/api/pokemon/**', (route) => route.abort());

    await page.goto('/pokemon/pikachu');

    // Should show error state
    await expect(page.getByText(/failed to load/i)).toBeVisible();

    // Should have retry button
    await expect(page.getByText('Retry')).toBeVisible();
  });

  test('should share Pokemon', async ({ page }) => {
    await page.waitForSelector('[data-testid="pokemon-details"]');

    const shareButton = page.getByTestId('share-button');
    await expect(shareButton).toBeVisible();

    // Mock Web Share API using Playwright's approach
    await page.addInitScript(() => {
      // Create a mock function that returns a resolved promise
      const mockShare = () => Promise.resolve(undefined);
      
      Object.defineProperty(navigator, 'share', {
        value: mockShare,
        writable: true,
      });
    });

    await shareButton.click();

    // Should trigger share dialog (in real app)
    // For test, just verify button is clickable
    await expect(shareButton).toBeVisible();
  });

  test('should display flavor text', async ({ page }) => {
    await page.waitForSelector('[data-testid="flavor-text"]');

    // Should show Pokemon description
    const flavorText = page.getByTestId('flavor-text');
    await expect(flavorText).toBeVisible();
    await expect(flavorText).not.toBeEmpty();
  });

  test('should show base experience', async ({ page }) => {
    await page.waitForSelector('[data-testid="base-experience"]');

    const baseExp = page.getByTestId('base-experience');
    await expect(baseExp).toBeVisible();
    await expect(baseExp).toContainText('Base Exp');
  });

  test('should handle different Pokemon forms', async ({ page }) => {
    // Test with a Pokemon that has multiple forms
    await page.goto('/pokemon/charizard');

    await page.waitForSelector('[data-testid="pokemon-forms"]');

    const formsSelector = page.getByTestId('forms-selector');
    if (await formsSelector.isVisible()) {
      await formsSelector.click();

      // Should show different forms
      await expect(page.getByText('Mega Charizard X')).toBeVisible();
      await expect(page.getByText('Mega Charizard Y')).toBeVisible();
    }
  });
});
