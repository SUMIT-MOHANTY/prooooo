/**
 * MSW Setup for Vitest tests
 * Configures the mock server for unit testing
 */
import { setupServer } from 'msw/node';
import { handlers } from './api-handlers';

// Create the mock server
export const server = setupServer(...handlers);

// Export for easy access in tests
export { handlers } from './api-handlers';
export { resetMockData } from './api-handlers';
