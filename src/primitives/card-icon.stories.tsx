import type { Meta, StoryObj } from '@storybook/react-vite';
import { File01Icon } from '@hugeicons-pro/core-stroke-standard';
import { CardIcon } from './card-icon';

const meta = {
  title: 'Atoms/Product shell/card-icon',
  component: CardIcon,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
  args: { icon: File01Icon },
} satisfies Meta<typeof CardIcon>;

export default meta;
type Story = StoryObj<typeof CardIcon>;

export const Playground: Story = {};
