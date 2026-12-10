import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Button } from './Button';

const meta = {
  component: Button,
  args: { fieldName: 'decision', label: 'Approve', value: 'approve', onChange: fn(), onError: fn() },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Approve' }));
    await expect(args.onChange).toHaveBeenCalledWith({
      fieldName: 'decision',
      component: 'Button',
      value: 'approve',
      trigger: 'commit',
      valid: true,
    });
  },
};

export const Primary: Story = { args: { variant: 'primary' } };

/**
 * Proves the preview loads the app CSS and applies the dark theme on `<html>`:
 * buttons.css sets the secondary border to `--valyx-border` (#2a2c31) under `html.dark`.
 */
export const CssCheck: Story = {
  args: { variant: 'secondary' },
  globals: { theme: 'dark' },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvasElement.ownerDocument.documentElement).toHaveClass('dark');
    await expect(getComputedStyle(canvas.getByRole('button', { name: 'Approve' })).borderTopColor).toBe(
      'rgb(42, 44, 49)',
    );
  },
};

export const Destructive: Story = { args: { variant: 'destructive', label: 'Discard draft', value: 'discard' } };

export const WithoutValue: Story = {
  args: { label: 'Skip this step', value: undefined },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Skip this step' }));
    await expect(args.onChange).toHaveBeenCalledWith(expect.objectContaining({ value: 'Skip this step' }));
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Approve' })).toBeDisabled();
  },
};

/** `label` is required. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { label: undefined },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ fieldName: 'decision', component: 'Button', kind: 'props', path: '/label' }),
    );
  },
};
