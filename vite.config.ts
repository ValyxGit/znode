import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { federation } from "@module-federation/vite";

export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    tailwindcss(),
    ...(command === "build"
      ? [
          federation({
      name: "valyx_chat_ui",
      filename: "remoteEntry.js",
      exposes: {
        "./ChatUI": "./src/federation.ts",
        "./styles": "./src/styles/index.css",
      },
            shared: {
              react: { singleton: true, requiredVersion: "^18.3.0" },
              "react-dom": { singleton: true, requiredVersion: "^18.3.0" },
            },
          }),
        ]
      : []),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@hugeicons-pro/core-stroke-standard": path.resolve(
        __dirname,
        "./src/shims/hugeicons-pro-stroke.ts",
      ),
      "@hugeicons-pro/core-solid-standard": path.resolve(
        __dirname,
        "./src/shims/hugeicons-pro-solid.ts",
      ),
    },
  },
  build: {
    target: "chrome89",
    minify: false,
    cssCodeSplit: false,
    modulePreload: false,
  },
}));