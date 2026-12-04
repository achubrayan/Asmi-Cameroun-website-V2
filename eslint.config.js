import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'netlify/functions-dist', '.netlify']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      // Component modules also export shared labels, formatters and tRPC clients.
      // This development-only HMR convention is not a production safety rule.
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    // Unused scaffold components retain their upstream interaction patterns.
    files: ['src/components/ui/**/*.tsx', 'src/components/AuthLayout.tsx'],
    rules: {
      'react-hooks/purity': 'off',
      'react-hooks/set-state-in-effect': 'off',
    },
  },
])
