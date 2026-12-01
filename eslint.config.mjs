import eslint from '@eslint/js';
import {defineConfig, globalIgnores} from 'eslint/config';
import globals from 'globals';

export default defineConfig(
  globalIgnores(['.nx/**', 'dist/**', '**/coverage/**']),
  {
    // Browser extension code: service worker, popup, content script and offscreen document.
    files: ['projects/extension/*.js'],
    extends: [eslint.configs.recommended],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.serviceworker,
        chrome: 'readonly',
        readCounterSafe: 'readonly',
      },
    },
    rules: {eqeqeq: ['error', 'always', {null: 'ignore'}]},
  },
  {
    files: ['projects/scripts/*.mjs'],
    extends: [eslint.configs.recommended],
    languageOptions: {globals: globals.node},
    rules: {eqeqeq: ['error', 'always', {null: 'ignore'}]},
  },
  {
    files: ['projects/extension/*.mjs'],
    extends: [eslint.configs.recommended],
    languageOptions: {globals: {...globals.node, ...globals.browser}},
  },
);
