import type { StorybookConfig } from "@storybook/react-vite";
import path from "node:path";

const config: StorybookConfig = {
  // Vercel / design catalog: atoms only (chat tokens + UI primitives). Higher layers keep code but no Storybook entries.
  stories: ["../src/tokens/**/*.stories.@(ts|tsx)", "../src/primitives/**/*.stories.@(ts|tsx)"],
  staticDirs: ["./public"],
  addons: ["@storybook/addon-essentials", "@storybook/addon-links", "@storybook/addon-interactions"],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  viteFinal: async (config) => {
    config.resolve = config.resolve ?? {};
    config.resolve.alias = {
      ...config.resolve.alias,
      "@": path.resolve(__dirname, "../src"),
      "@hugeicons-pro/core-stroke-standard": path.resolve(
        __dirname,
        "../src/shims/hugeicons-pro-stroke.ts",
      ),
      "@hugeicons-pro/core-solid-standard": path.resolve(
        __dirname,
        "../src/shims/hugeicons-pro-solid.ts",
      ),
    };
    config.plugins = (config.plugins ?? []).filter(
      (p) => (p as { name?: string }).name !== "module-federation",
    );
    return config;
  },
};

export default config;