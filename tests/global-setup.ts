import { chromium, type FullConfig } from '@playwright/test';

async function globalSetup(config: FullConfig) {
  console.log('🚀 Starting global test setup...');

  // Set up test database or other global fixtures
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    // Wait for the server to be ready
    console.log('⏳ Waiting for server to be ready...');
    await page.goto(config.webServer?.url || 'http://localhost:3000');
    await page.waitForSelector('[data-testid="app-ready"]', { timeout: 30000 });
    console.log('✅ Server is ready');
  } catch (error) {
    console.error('❌ Server failed to start:', error);
    throw error;
  } finally {
    await context.close();
    await browser.close();
  }

  console.log('✅ Global setup completed');
}

export default globalSetup;
