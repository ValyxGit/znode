import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './button';

const meta = {
  title: 'Molecules/Chat session/Atoms/button',
  component: Button,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: '',
      },
    },
  },
  args: { children: 'Continue', variant: 'ghost', size: 'default' },
  argTypes: {
    variant: {
      control: 'select',
      options: ['ghost', 'primary', 'secondary', 'destructive', 'link'],
    },
    size: {
      control: 'select',
      options: ['default', 'sm', 'lg', 'icon', 'icon-sm', 'icon-lg'],
    },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean' },
    success: { control: 'boolean' },
    children: { control: 'text' },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof Button>;

export const Playground: Story = {};
export const Primary: Story = { args: { variant: 'primary' } };
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Destructive: Story = {
  args: { variant: 'destructive', children: 'Delete' },
};
export const Link: Story = {
  args: { variant: 'link', children: 'View details' },
};
export const Small: Story = { args: { size: 'sm', variant: 'secondary' } };
export const Large: Story = {
  args: { size: 'lg', variant: 'primary', children: 'Create report' },
};
export const Loading: Story = {
  args: { variant: 'primary', loading: true, children: 'Save' },
};
export const Disabled: Story = { args: { disabled: true, variant: 'primary' } };
export const AllVariants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button variant="ghost">Ghost</Button>
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="destructive">Destructive</Button>
      <Button variant="link">Link</Button>
    </div>
  ),
};
