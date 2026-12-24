const nextJest = require('next/jest');

const createJestConfig = nextJest({ dir: './' });

module.exports = createJestConfig({
	testEnvironment: 'jsdom',
	testMatch: ['**/*.spec.ts'],
	modulePathIgnorePatterns: ['<rootDir>/.next/'],
});
