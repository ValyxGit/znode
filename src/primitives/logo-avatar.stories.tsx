import type { Meta, StoryObj } from '@storybook/react-vite';
import { LogoAvatar } from './logo-avatar';

const meta = {
  title: 'Atoms/Product shell/logo-avatar',
  component: LogoAvatar,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
  args: { domain: 'stripe.com', fallback: 'S', size: 32 },
  argTypes: {
    domain: { control: 'text' },
    fallback: { control: 'text' },
    size: { control: { type: 'number', min: 16, max: 64 } },
    transparent: { control: 'boolean' },
  },
} satisfies Meta<typeof LogoAvatar>;

export default meta;
type Story = StoryObj<typeof LogoAvatar>;

export const Playground: Story = {};
export const Monogram: Story = {
  args: { domain: '', fallback: '?', size: 32 },
};
