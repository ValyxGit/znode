// This file has been automatically migrated to valid ESM format by Storybook.
import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook/react-vite';
import path, { dirname } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const CHAT_SESSION_ATOM_STORIES = '../src/chat-session/atoms/**/*.stories.tsx';
const CHAT_SESSION_MOLECULE_STORIES = '../src/chat-session/molecules/**/*.stories.tsx';
const CHAT_SESSION_ORGANISM_STORIES = '../src/chat-session/organisms/**/*.stories.tsx';

/** Storybook 11 reads `storySorts` here (not `preview.parameters.options.storySort`). */
const CHAT_SESSION_STORY_SORT = {
  order: [
    'Chat session',
    [
      'Organisms',
      [
        'Registry',
        'TabbedMultiSelect',
        'ChoiceList',
        'DateRangePicker',
        'FileSourcePicker',
        'ConnectionForm',
        'StructuredForm',
        'QuestionFrame',
        '*',
      ],
      'Molecules',
      [
        'Single-select list',
        'Multi-select scope',
        'Date range',
        'File and portal',
        'Structured edit',
        'Display and details',
        'Transcript chrome',
        'Multi-select list',
        '*',
      ],
      'Atoms',
      ['*'],
    ],
    '*',
  ],
};

const config: StorybookConfig = {
  stories: [CHAT_SESSION_ATOM_STORIES, CHAT_SESSION_MOLECULE_STORIES, CHAT_SESSION_ORGANISM_STORIES],
  storySorts: [CHAT_SESSION_STORY_SORT],
  staticDirs: ['./public'],
  addons: ['@storybook/addon-links', '@storybook/addon-mcp', '@storybook/addon-docs', '@storybook/addon-vitest'],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  viteFinal: async (config) => {
    config.resolve = config.resolve ?? {};
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': path.resolve(__dirname, '../src'),
      '@hugeicons-pro/core-stroke-standard': path.resolve(__dirname, '../src/shims/hugeicons-pro-stroke.ts'),
      '@hugeicons-pro/core-solid-standard': path.resolve(__dirname, '../src/shims/hugeicons-pro-solid.ts'),
    };
    config.plugins = (config.plugins ?? []).filter((p) => (p as { name?: string }).name !== 'module-federation');
    return config;
  },
};

export default config;
