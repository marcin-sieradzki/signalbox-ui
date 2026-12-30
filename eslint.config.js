import { join } from 'node:path'

import js from '@eslint/js'
import tailwind from 'eslint-plugin-better-tailwindcss'
import reactHooks from 'eslint-plugin-react-hooks'
import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'

const styles = join(import.meta.dirname, 'registry/base/theme.css')

export default defineConfig(
  globalIgnores([
    '**/dist',
    '**/.next',
    'site/out',
    'site/generated',
    'site/next-env.d.ts',
    'design',
    'model',
    'registry/test/*-app',
    // Built wrong on purpose.
    'registry/skill/screens/*/before.tsx',
    'evals/template',
    'evals/samples',
    'evals/results',
  ]),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: { '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true }] },
  },
  {
    files: ['**/*.tsx'],
    plugins: { 'better-tailwindcss': tailwind, 'react-hooks': reactHooks },
    settings: { 'better-tailwindcss': { entryPoint: styles } },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // Only our own values (ADR 0011).
      'better-tailwindcss/no-unknown-classes': ['error', { ignore: ['^dark$'] }],
      'better-tailwindcss/no-conflicting-classes': 'error',
      'better-tailwindcss/no-restricted-classes': [
        'error',
        {
          restrict: [
            { pattern: '^(?:.*:)?dark:.*$', message: 'A token already holds its dark value. Remove the dark: style.' },
            {
              pattern: '^(?:.*:)?[^:\\[]*(?:\\[[^\\]]*\\]|\\([^)]*\\))(?:/.+)?!?$',
              message: 'Use a token instead of a value made up here.',
            },
          ],
        },
      ],
    },
  },
)
