import { expect, test } from '@playwright/test';

test.describe('Pokemon Search E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should search for Pokemon and display results', async ({ page }) => {
    // Wait for page to load
    await page.waitForSelector('[data-testid="pokemon-list"]');

    // Find search input
    const searchInput = page.getByLabel('Search Pokemon');
    await expect(searchInput).toBeVisible();

    // Type search query
    await searchInput.fill('bulbasaur');

    // Wait for search results
    await page.waitForSelector('[data-testid="pokemon-card"]', { timeout: 5000 });

    // Verify search results
    const pokemonCards = page.getByTestId('pokemon-card');
    await expect(pokemonCards.first()).toContainText('bulbasaur');
  });

  test('should handle no search results gracefully', async ({ page }) => {
    const searchInput = page.getByLabel('Search Pokemon');
    await searchInput.fill('nonexistentpokemon123');

    // Should show "no results" message
    await expect(page.getByText('No Pokemon found')).toBeVisible({ timeout: 5000 });
  });

  test('should display Pokemon details when clicking on a card', async ({ page }) => {
    // Search for a Pokemon first
    const searchInput = page.getByLabel('Search Pokemon');
    await searchInput.fill('pikachu');

    await page.waitForSelector('[data-testid="pokemon-card"]');

    // Click on the first Pokemon card
    const firstCard = page.getByTestId('pokemon-card').first();
    await firstCard.click();

    // Should navigate to details page
    await expect(page).toHaveURL(/\/pokemon\/pikachu/);

    // Verify details are displayed
    await expect(page.getByTestId('pokemon-details')).toBeVisible();
    await expect(page.getByTestId('pokemon-name')).toContainText('pikachu');
    await expect(page.getByTestId('pokemon-image')).toBeVisible();
  });

  test('should handle pagination in search results', async ({ page }) => {
    // Search for a common term that returns many results
    const searchInput = page.getByLabel('Search Pokemon');
    await searchInput.fill('a'); // Very broad search

    await page.waitForSelector('[data-testid="pokemon-card"]');

    // Should see pagination controls
    const nextButton = page.getByLabel('Next page');
    await expect(nextButton).toBeVisible();

    // Click next page
    await nextButton.click();

    // Should load next page of results
    await page.waitForSelector('[data-testid="pokemon-card"]', { timeout: 5000 });

    // Verify we're on page 2
    await expect(page.getByText('Page 2')).toBeVisible();
  });

  test('should debounce search input', async ({ page }) => {
    const searchInput = page.getByLabel('Search Pokemon');

    // Type quickly without waiting
    await searchInput.fill('p');
    await searchInput.fill('pi');
    await searchInput.fill('pik');
    await searchInput.fill('pika');
    await searchInput.fill('pikac');
    await searchInput.fill('pikach');
    await searchInput.fill('pikachu');

    // Should only trigger one search after debouncing
    await page.waitForTimeout(500); // Wait for debounce

    // Should show results for final search term
    await page.waitForSelector('[data-testid="pokemon-card"]', { timeout: 5000 });

    const cards = page.getByTestId('pokemon-card');
    await expect(cards.first()).toContainText('pikachu');
  });

  test('should persist search results when navigating back', async ({ page }) => {
    // Perform search
    const searchInput = page.getByLabel('Search Pokemon');
    await searchInput.fill('charizard');

    await page.waitForSelector('[data-testid="pokemon-card"]');

    // Click on a result
    const firstCard = page.getByTestId('pokemon-card').first();
    await firstCard.click();

    // Navigate back
    await page.goBack();

    // Search results should still be visible
    await expect(page.getByTestId('pokemon-card')).toBeVisible();
    await expect(searchInput).toHaveValue('charizard');
  });

  test('should handle empty search query', async ({ page }) => {
    const searchInput = page.getByLabel('Search Pokemon');

    // Type something and then clear it
    await searchInput.fill('bulbasaur');
    await page.waitForSelector('[data-testid="pokemon-card"]');

    await searchInput.fill('');

    // Should show all Pokemon or placeholder
    await expect(page.getByTestId('pokemon-list')).toBeVisible();
  });

  test('should be accessible via keyboard', async ({ page }) => {
    const searchInput = page.getByLabel('Search Pokemon');

    // Focus search input
    await searchInput.focus();

    // Type search query
    await page.keyboard.type('eevee');

    // Use arrow keys to navigate results
    await page.keyboard.press('ArrowDown');

    // Press Enter to select first result
    await page.keyboard.press('Enter');

    // Should navigate to Pokemon details
    await expect(page).toHaveURL(/\/pokemon\/eevee/);
  });

  test('should show loading states during search', async ({ page }) => {
    const searchInput = page.getByLabel('Search Pokemon');

    // Start typing search
    await searchInput.fill('dragon');

    // Should show loading indicator
    await expect(page.getByTestId('search-loading')).toBeVisible();

    // Wait for results
    await page.waitForSelector('[data-testid="pokemon-card"]');

    // Loading indicator should disappear
    await expect(page.getByTestId('search-loading')).not.toBeVisible();
  });

  test('should handle network errors gracefully', async ({ page }) => {
    // Simulate network conditions
    await page.route('**/api/pokemon/search*', (route) => route.abort());

    const searchInput = page.getByLabel('Search Pokemon');
    await searchInput.fill('pikachu');

    // Should show error message
    await expect(page.getByText(/search failed/i)).toBeVisible({ timeout: 5000 });

    // Should have retry button
    const retryButton = page.getByText('Retry');
    await expect(retryButton).toBeVisible();
  });

  test('should cache search results', async ({ page }) => {
    const searchInput = page.getByLabel('Search Pokemon');

    // Perform search
    await searchInput.fill('mew');
    await page.waitForSelector('[data-testid="pokemon-card"]');

    // Clear and re-enter same search
    await searchInput.fill('');
    await searchInput.fill('mew');

    // Should show cached results immediately (no loading)
    await expect(page.getByTestId('pokemon-card')).toBeVisible({ timeout: 1000 });
    await expect(page.getByTestId('search-loading')).not.toBeVisible();
  });
});
