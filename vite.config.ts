import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { federation } from '@module-federation/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    tailwindcss(),
    ...(command === 'build'
      ? [
          federation({
            name: 'znode',
            filename: 'remoteEntry.js',
            exposes: {
              './ChatUI': './src/federation.ts',
              './styles': './src/styles/index.css',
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
      '@hugeicons-pro/core-stroke-standard': path.resolve(__dirname, './src/shims/hugeicons-pro-stroke.ts'),
      '@hugeicons-pro/core-solid-standard': path.resolve(__dirname, './src/shims/hugeicons-pro-solid.ts'),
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
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/__tests__/**/*.test.{ts,tsx}'],
  },
}));
