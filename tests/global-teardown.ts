import type { FullConfig } from '@playwright/test';

async function globalTeardown(_config: FullConfig) {
  console.log('🧹 Starting global test teardown...');

  // Clean up test data, close database connections, etc.

  // Example: Clean up test database
  // await cleanupTestDatabase();

  // Example: Clear test files
  // await cleanupTestFiles();

  console.log('✅ Global teardown completed');
}

export default globalTeardown;
