import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { federation } from '@module-federation/vite';
import { defineConfig } from 'vitest/config';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { minifyUniver, scopeUniverCss } from './vite-plugins-univer';

export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    tailwindcss(),
    scopeUniverCss(),
    minifyUniver(),
    ...(command === 'build'
      ? [
          federation({
            name: 'znode',
            filename: 'remoteEntry.js',
            // Declarations come from `npm run build:types` (TS 7); the plugin's own tsc run is not needed.
            dts: false,
            // All CSS is one file (cssCodeSplit: false); attach it to each expose so loading `./ChatUI` through the
            // federation runtime also adds znode's styles to the host page.
            bundleAllCSS: true,
            exposes: {
              './ChatUI': './src/federation.ts',
              './styles': './src/styles/index.css',
              // The generated LLM metadata, for hosts that check agent output or show examples (zoolander's dev page).
              './metadata': './schemas/chat-llm-metadata.json',
            },
            shared: {
              react: { singleton: true, requiredVersion: '^18.3.0' },
              'react-dom': { singleton: true, requiredVersion: '^18.3.0' },
            },
          }),
        ]
      : []),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'chrome89',
    minify: false,
    cssCodeSplit: false,
    modulePreload: false,
  },
  preview: {
    host: true,
    port: 4173,
    strictPort: true,
    // zoolander loads remoteEntry.js from here in local development, from local.valyx.com or localhost.
    cors: { origin: [/^https?:\/\/local\.valyx\.com(:\d+)?$/, /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/] },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'jsdom',
          globals: true,
          setupFiles: ['./vitest.setup.ts'],
          include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
        },
      },
      {
        extends: true,
        plugins: [
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({ configDir: path.join(import.meta.dirname, '.storybook') }),
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
}));
