// Global test setup for property-based testing
const fc = require('fast-check');

// Configure fast-check for consistent property-based testing
fc.configureGlobal({
  numRuns: 100, // Minimum 100 iterations as specified in design
  verbose: true,
  seed: process.env.FC_SEED ? parseInt(process.env.FC_SEED) : undefined
});

// Global test timeout for property-based tests
jest.setTimeout(30000);