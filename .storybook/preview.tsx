import type { Preview } from "@storybook/react";
import { TooltipProvider } from "@/primitives/tooltip";
import { Toaster } from "sonner";
import "../src/styles/index.css";

const preview: Preview = {
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    controls: {
      expanded: true,
      matchers: { color: /(background|color)$/i, date: /Date$/i },
    },
    docs: { toc: true },
    options: {
      storySort: {
        order: ["Atoms", ["ChatCardSurface", "ShimmerText", "Disclosure", "*"], ["*"]],
      },
    },
  },
  decorators: [
    (Story, context) => {
      const isDark = context.globals.theme === "dark";
      return (
        <div className={isDark ? "dark" : ""}>
          <TooltipProvider delayDuration={200}>
            <div className="min-h-[200px] bg-background p-6 text-foreground antialiased">
              <Story />
            </div>
            <Toaster position="top-center" richColors />
          </TooltipProvider>
        </div>
      );
    },
  ],
  globalTypes: {
    theme: {
      name: "Theme",
      description: "Light or dark",
      defaultValue: "light",
      toolbar: {
        icon: "circlehollow",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
      },
    },
  },
};

export default preview;