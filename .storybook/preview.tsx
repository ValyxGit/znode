import { withThemeByClassName } from '@storybook/addon-themes';
import type { Preview } from '@storybook/react-vite';
import '../src/styles/index.css';

/** Theme and global styles only. Components render as they are: no chat column, no card chrome. */
const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    controls: { expanded: true },
    docs: { toc: true },
    // Accessibility violations fail the story tests.
    a11y: { test: 'error' },
    // Canvas follows the theme tokens, so dark mode darkens the whole canvas, not just the story.
    backgrounds: {
      options: {
        page: { name: 'background', value: 'var(--zn-background)' },
        muted: { name: 'muted', value: 'var(--zn-muted)' },
      },
    },
  },
  initialGlobals: { backgrounds: { value: 'page' } },
  decorators: [
    // The theme CSS keys off `html.dark`, and Popover/Select portal to <body>, so the class goes on <html>.
    withThemeByClassName({ themes: { light: '', dark: 'dark' }, defaultTheme: 'light' }),
    (Story) => (
      <div className="text-foreground antialiased">
        <Story />
      </div>
    ),
  ],
};

export default preview;
