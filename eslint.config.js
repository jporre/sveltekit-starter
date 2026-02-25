import prettier from 'eslint-config-prettier'
import { fileURLToPath } from 'node:url'
import { includeIgnoreFile } from '@eslint/compat'
import js from '@eslint/js'
import svelte from 'eslint-plugin-svelte'
import globals from 'globals'
import ts from 'typescript-eslint'
import svelteConfig from './svelte.config.js'

const gitignorePath = fileURLToPath(new URL('./.gitignore', import.meta.url))

export default ts.config(
  includeIgnoreFile(gitignorePath),
  js.configs.recommended,
  ...ts.configs.strictTypeChecked,
  ...svelte.configs.recommended,
  prettier,
  ...svelte.configs.prettier,

  // =============================================================================
  // GLOBAL SETTINGS
  // =============================================================================
  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      parserOptions: {
        projectService: true,
        tsconfigRootDir: fileURLToPath(new URL('.', import.meta.url)),
      },
    },
  },

  // =============================================================================
  // TYPESCRIPT RULES (Constitution: Principle V - Type Safety Everywhere)
  // =============================================================================
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.svelte'],
    rules: {
      // No `any` type - use `unknown` and narrow
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unsafe-argument': 'error',
      '@typescript-eslint/no-unsafe-assignment': 'error',
      '@typescript-eslint/no-unsafe-call': 'error',
      '@typescript-eslint/no-unsafe-member-access': 'error',
      '@typescript-eslint/no-unsafe-return': 'error',

      // Consistent type imports
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports', fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/consistent-type-exports': 'error',

      // No unused variables
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],

      // Require explicit return types on exported functions
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',

      // No non-null assertions without validation
      '@typescript-eslint/no-non-null-assertion': 'error',

      // Prefer nullish coalescing
      '@typescript-eslint/prefer-nullish-coalescing': 'error',
      '@typescript-eslint/prefer-optional-chain': 'error',

      // No floating promises
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',

      // Disable base rules that conflict with TypeScript
      'no-undef': 'off',
      'no-unused-vars': 'off',
    },
  },

  // =============================================================================
  // SVELTE RULES (Constitution: Principle I - Svelte 5 Runes Only)
  // =============================================================================
  {
    files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
    languageOptions: {
      parserOptions: {
        projectService: true,
        extraFileExtensions: ['.svelte'],
        parser: ts.parser,
        svelteConfig,
      },
    },
    rules: {
      // Svelte 5 runes enforcement
      'svelte/no-reactive-reassign': 'error',
      'svelte/valid-compile': 'error',

      // Accessibility
      'svelte/no-at-html-tags': 'warn',

      // Best practices
      'svelte/no-unused-svelte-ignore': 'error',
      'svelte/require-each-key': 'error',

      // Style consistency
      'svelte/prefer-class-directive': 'error',
      'svelte/prefer-style-directive': 'error',
      'svelte/shorthand-attribute': 'error',
      'svelte/shorthand-directive': 'error',
      'svelte/spaced-html-comment': 'error',

      // Block structure
      'svelte/no-useless-mustaches': 'error',
      'svelte/mustache-spacing': 'error',
      'svelte/html-quotes': ['error', { prefer: 'double' }],

      // Prevent legacy patterns (Svelte 4 style)
      'svelte/no-export-load-in-svelte-module-in-kit-pages': 'error',
    },
  },

  // =============================================================================
  // IMPORT RULES (Constitution: Principle VII - Feature Architecture)
  // =============================================================================
  {
    files: ['src/**/*.ts', 'src/**/*.svelte'],
    rules: {
      // Prevent circular dependencies and enforce module boundaries
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              // Prevent deep imports across features
              group: ['$lib/features/*/server/*', '!$lib/features/*/server/index.server'],
              message: 'Deep imports from feature server modules are forbidden. Use the public API from index.server.ts or the feature index.ts',
            },
            {
              // Prevent importing .server.ts in client code (caught at build, but good to lint)
              group: ['*.server', '*.server.ts', '*.server.js'],
              importNames: ['*'],
              message: 'Server modules cannot be imported in client code. Check file placement.',
            },
          ],
        },
      ],
    },
  },

  // =============================================================================
  // UI COMPONENTS (No domain logic)
  // =============================================================================
  {
    files: ['src/lib/ui/**/*.svelte', 'src/lib/ui/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['$lib/features/*'],
              message: 'Shared UI components must not import from features. They should be domain-agnostic.',
            },
            {
              group: ['$lib/server/*', '*.server.ts'],
              message: 'UI components cannot import server modules.',
            },
          ],
        },
      ],
    },
  },

  // =============================================================================
  // ROUTES (Must be thin wrappers)
  // =============================================================================
  {
    files: ['src/routes/**/*.svelte'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['$lib/server/*', 'drizzle-orm', 'better-sqlite3'],
              message: 'Route components must not import server/database modules directly. Use feature modules.',
            },
          ],
        },
      ],
    },
  },

  // =============================================================================
  // SERVER FILES (Must use .server.ts extension for secrets)
  // =============================================================================
  {
    files: ['src/lib/server/**/*.ts', 'src/**/server/**/*.ts'],
    rules: {
      // Server files should have explicit types for security
      '@typescript-eslint/explicit-function-return-type': ['warn', { allowExpressions: true, allowTypedFunctionExpressions: true }],
    },
  },

  // =============================================================================
  // GENERAL CODE QUALITY (Constitution: Principle III - Minimalistic Code)
  // =============================================================================
  {
    files: ['**/*.ts', '**/*.js', '**/*.svelte'],
    rules: {
      // Prefer const
      'prefer-const': 'error',

      // No console.log in production code (warn only)
      'no-console': ['warn', { allow: ['warn', 'error'] }],

      // No debugger
      'no-debugger': 'error',

      // Consistent arrow functions
      'arrow-body-style': ['error', 'as-needed'],

      // Object shorthand
      'object-shorthand': 'error',

      // Prefer template literals
      'prefer-template': 'error',

      // No var
      'no-var': 'error',

      // Eqeqeq
      eqeqeq: ['error', 'always', { null: 'ignore' }],
    },
  },

  // =============================================================================
  // TEST FILES (Relaxed rules)
  // =============================================================================
  {
    files: ['**/*.test.ts', '**/*.spec.ts', 'tests/**/*'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      'no-console': 'off',
    },
  },

  // =============================================================================
  // CONFIG FILES (Relaxed rules + disable type-checking for root configs)
  // =============================================================================
  {
    files: ['*.config.ts', '*.config.js', 'vite.config.*', 'svelte.config.*', 'drizzle.config.*', 'e2e/**/*.ts'],
    ...ts.configs.disableTypeChecked,
  },
)
