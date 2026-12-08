// ESLint flat config — aligned with zoolander (.eslintrc rules + prettier).
import js from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier';
import importPlugin from 'eslint-plugin-import';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import prettierPlugin from 'eslint-plugin-prettier';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import storybook from 'eslint-plugin-storybook';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const lintFiles = [
  'src/**/*.ts',
  'src/**/*.tsx',
  '**/*.stories.tsx',
  '.storybook/**/*.ts',
  '.storybook/**/*.tsx',
  'vitest.setup.ts',
  'vite.config.ts',
  'eslint.config.js',
];

export default tseslint.config(
  {
    ignores: ['dist/**', 'storybook-static/**', 'node_modules/**', 'scripts/**', 'schemas/**'],
  },
  {
    files: lintFiles,
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    settings: {
      react: { version: 'detect' },
      'import/resolver': {
        typescript: {
          project: './tsconfig.json',
        },
      },
    },
    plugins: {
      react,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
      import: importPlugin,
      'jsx-a11y': jsxA11y,
      prettier: prettierPlugin,
    },
    rules: {
      ...react.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.configs.recommended.rules,
      'prettier/prettier': 'error',
      'react/prop-types': 'off',
      'react/react-in-jsx-scope': 'off',
      'react/no-unescaped-entities': 'off',
      'jsx-a11y/click-events-have-key-events': 'off',
      'jsx-a11y/no-static-element-interactions': 'off',
      'jsx-a11y/no-autofocus': 'off',
      'no-useless-escape': 'off',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          vars: 'all',
          args: 'after-used',
          ignoreRestSiblings: true,
          argsIgnorePattern: '^_',
        },
      ],
      'import/no-named-as-default-member': 'off',
      'import/no-named-as-default': 'off',
      'react-refresh/only-export-components': 'off',
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'zod', message: 'Use @sinclair/typebox in znode, not zod.' },
            { name: 'zod/v3', message: 'Use @sinclair/typebox in znode, not zod.' },
            { name: 'zod/v4', message: 'Use @sinclair/typebox in znode, not zod.' },
          ],
          patterns: [{ group: ['zod/*'], message: 'Use @sinclair/typebox in znode, not zod.' }],
        },
      ],
    },
  },
  {
    files: ['src/primitives/**/*', 'src/storybook/**/*', '.storybook/**/*', '**/*.stories.tsx'],
    rules: {
      'react-hooks/exhaustive-deps': 'off',
    },
  },
  eslintConfigPrettier,
  storybook.configs['flat/recommended'],
);
