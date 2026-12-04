// This file has been automatically migrated to valid ESM format by Storybook.
import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook/react-vite';
import path, { dirname } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/** Atoms used in Home agent chat — no product-grid shell in Storybook. */
const CHAT_ATOM_STORIES = [
  'alert-dialog',
  'button',
  'button-group',
  'card',
  'checkbox',
  'combobox',
  'date-field',
  'dialog',
  'dropdown-menu',
  'input',
  'input-group',
  'kbd',
  'label',
  'pill-tabs',
  'popover',
  'radio-group',
  'scroll-area',
  'select',
  'separator',
  'skeleton',
  'textarea',
  'tooltip',
].map((name) => `../src/primitives/${name}.stories.tsx`);

const CHAT_TOKEN_STORIES = [
  '../src/tokens/ChatCardSurface.stories.tsx',
  '../src/tokens/Disclosure.stories.tsx',
  '../src/tokens/ShimmerText.stories.tsx',
];

const config: StorybookConfig = {
  stories: [
    '../src/molecules/chat-session/**/*.stories.@(ts|tsx)',
    '../src/molecules/composer/**/*.stories.@(ts|tsx)',
    ...CHAT_TOKEN_STORIES,
    ...CHAT_ATOM_STORIES,
  ],
  staticDirs: ['./public'],
  addons: ['@storybook/addon-links', '@storybook/addon-mcp', '@storybook/addon-docs'],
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
  storySorts: [{ order: ['Molecules', ['Chat session', ['Thread', 'Layout', 'Atoms', 'Parts', '*']]] }],
};

export default config;
