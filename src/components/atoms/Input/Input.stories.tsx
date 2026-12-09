import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Input } from './Input';

const meta = {
  component: Input,
  args: {
    fieldName: 'contactName',
    label: 'Contact name',
    placeholder: 'e.g. Priya Sharma',
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Contact name' }), 'Priya');
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'contactName',
      component: 'Input',
      value: 'Priya',
      trigger: 'input',
      valid: true,
    });
    await userEvent.tab();
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: 'Priya', trigger: 'commit' }),
    );
  },
};

export const WithValue: Story = {
  args: { value: 'Priya Sharma', description: 'The person who approves payments.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toHaveValue('Priya Sharma');
  },
};

export const Email: Story = {
  args: { fieldName: 'email', label: 'Email', inputType: 'email', placeholder: 'name@company.com' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Email' }), 'priya@');
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ valid: false, issues: [{ path: '/', message: 'Enter a valid email address.' }] }),
    );
  },
};

export const Required: Story = {
  args: { required: true, value: 'P' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.clear(canvas.getByRole('textbox'));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: '', valid: false, issues: [{ path: '/', message: 'This field is required.' }] }),
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true, value: 'Priya Sharma' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toHaveAttribute('readonly');
  },
};

/** `fieldName` must not be empty. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { fieldName: '' },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('alert')).toBeVisible();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'Input', kind: 'props', path: '/fieldName' }),
    );
  },
};
