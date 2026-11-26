import {defineConfig} from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['*.test.mjs'],
    coverage: {
      provider: 'v8',
      include: ['reader.js'],
      reporter: ['text', 'lcov'],
    },
  },
});
