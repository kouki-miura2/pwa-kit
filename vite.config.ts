import cloudflare from '@cloudflare/oxlint-config/vite-plus'
import { defineConfig } from 'vite-plus'

export default defineConfig({
  staged: {
    '*': 'vp check --fix',
  },
  fmt: {
    ignorePatterns: ['**/typed-router.d.ts'],
    semi: false,
    singleQuote: true,
    sortImports: true,
  },
  lint: {
    extends: [cloudflare],
    env: cloudflare.env,
    ignorePatterns: [
      ...cloudflare.ignorePatterns,
      '**/worker-configuration.d.ts',
      '**/typed-router.d.ts',
    ],
    options: { typeAware: false, typeCheck: false },
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    rules: {
      'func-style': ['error', 'expression'],
      'no-console': ['error', { allow: ['error'] }],
      'react/jsx-no-target-blank': 'off',
      // Mistakes Pinia's `use...Store` for React hooks
      'react-hooks/rules-of-hooks': 'off',
      'typescript/no-non-null-assertion': 'off',
      'vite-plus/prefer-vite-plus-imports': 'error',
    },
    overrides: [{ files: ['**/*.vue'], env: { vue: true } }],
  },
  run: {
    cache: true,
  },
})
