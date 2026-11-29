// ESLint for the k6 scripts (the k6 runtime's globals, no Node or browser) and the Node helper scripts.
// `npm run lint` runs it in CI, then `k6 inspect` on every scenario, then actionlint.
import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import globals from 'globals';

// What the k6 runtime defines, and nothing else: catches a stray `process.env` or `window` in a load script.
const k6Globals = { __ENV: 'readonly', __VU: 'readonly', __ITER: 'readonly', open: 'readonly', console: 'readonly' };

export default defineConfig(
  { ignores: ['node_modules/', 'results/'] },
  js.configs.recommended,
  {
    files: ['lib/**/*.js', 'scenarios/**/*.js'],
    languageOptions: { sourceType: 'module', globals: k6Globals },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      // Date.now() in k6 is per VU and fine; a bare global assignment is shared state by accident.
      'no-implicit-globals': 'error',
    },
  },
  {
    files: ['scripts/**/*.mjs', 'tests/**/*.mjs', 'eslint.config.mjs'],
    languageOptions: { sourceType: 'module', globals: globals.node },
  },
);
