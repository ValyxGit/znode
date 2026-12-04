import type { Preview } from '@storybook/react-vite';
import { TooltipProvider } from '@/primitives/tooltip';
import { Toaster } from 'sonner';
import '../src/styles/index.css';

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: {
      expanded: true,
      matchers: { color: /(background|color)$/i, date: /Date$/i },
    },
    docs: { toc: true },
  },
  decorators: [
    (Story, context) => {
      const isDark = context.globals.theme === 'dark';
      const fullscreen = context.parameters.layout === 'fullscreen';
      return (
        <div className={isDark ? 'dark' : ''}>
          <TooltipProvider delayDuration={200}>
            <div
              className={
                fullscreen
                  ? 'min-h-0 bg-background text-foreground antialiased'
                  : 'min-h-[200px] bg-background p-6 text-foreground antialiased'
              }
            >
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
      name: 'Theme',
      description: 'Light or dark',
      toolbar: {
        icon: 'circlehollow',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
      },
    },
  },
  initialGlobals: { theme: 'light' },
};

export default preview;
