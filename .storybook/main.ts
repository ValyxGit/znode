import { fileURLToPath } from 'node:url';
import path, { dirname } from 'node:path';
import type { StorybookConfig } from '@storybook/react-vite';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Sidebar: Introduction → Contract → Foundations → Organisms → Molecules → Atoms.
 * Titles come from the folder (`<tier>/<Name>/<Name>.stories.tsx` → `<Tier>/<Name>`), never from `title` or `id`.
 */
const config: StorybookConfig = {
  stories: [
    './*.mdx',
    { directory: '../src/components/organisms', files: '**/*.stories.tsx', titlePrefix: 'Organisms' },
    { directory: '../src/components/molecules', files: '**/*.stories.tsx', titlePrefix: 'Molecules' },
    { directory: '../src/components/atoms', files: '**/*.stories.tsx', titlePrefix: 'Atoms' },
  ],
  storySorts: [{ order: ['Introduction', 'Contract', 'Foundations', 'Organisms', 'Molecules', 'Atoms'] }],
  staticDirs: ['./public'],
  addons: [
    '@storybook/addon-links',
    '@storybook/addon-mcp',
    '@storybook/addon-docs',
    '@storybook/addon-a11y',
    '@storybook/addon-vitest',
    '@storybook/addon-themes',
  ],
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
