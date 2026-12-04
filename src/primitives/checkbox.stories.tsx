import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox } from './checkbox';

const meta = {
  title: 'Molecules/Chat session/Atoms/checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'In-thread multi-select lists. See **Thread → TDS — scope customers**.',
      },
    },
  },
  args: { 'aria-label': 'Option' },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof Checkbox>;

export const Playground: Story = {};
export const Checked: Story = {
  args: { defaultChecked: true, 'aria-label': 'Selected customer' },
};
