import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['**/tests/*.test.mjs'],
    environment: 'happy-dom',
    testTimeout: 10000,
    hookTimeout: 10000,
    teardownTimeout: 5000,
  },
})
