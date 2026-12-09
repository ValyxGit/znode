import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { ConnectionForm } from './ConnectionForm';

const meta = {
  component: ConnectionForm,
  args: {
    fieldName: 'gstLogin',
    label: 'Sign in to the GST portal',
    credentialOptions: [
      { value: 'cred-mumbai', label: 'Mumbai GSTIN (27AAACA1234F1Z5)' },
      { value: 'cred-pune', label: 'Pune GSTIN (27AAACA1234F2Z4)' },
    ],
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof ConnectionForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('radio', { name: /Pune GSTIN/ }));
    await expect(args.onChange).toHaveBeenCalledWith({
      fieldName: 'gstLogin',
      component: 'ConnectionForm',
      value: { method: 'saved', credential: 'cred-pune' },
      trigger: 'commit',
      valid: true,
    });
  },
};

export const WithValue: Story = {
  args: { value: { method: 'saved', credential: 'cred-mumbai' } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: /Mumbai GSTIN/ })).toHaveAttribute('aria-checked', 'true');
  },
};

/** New credentials are sent as the user types; the password is marked sensitive in the value schema. */
export const NewCredentials: Story = {
  args: { allowSave: true, description: 'Your password is used once and never shown to the assistant.' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Enter new credentials/ }));
    await userEvent.type(canvas.getByLabelText('Username'), 'acme-tax');
    await userEvent.type(canvas.getByLabelText('Password'), 's3cret');
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Save this credential' }));
    await userEvent.type(canvas.getByLabelText('Save as'), 'Mumbai – filing');
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'gstLogin',
      component: 'ConnectionForm',
      value: { method: 'new', username: 'acme-tax', password: 's3cret', saveAs: 'Mumbai – filing' },
      trigger: 'input',
      valid: true,
    });
  },
};

/** Without saved credentials the new-credentials panel starts open. */
export const NoSavedCredentials: Story = {
  args: { credentialOptions: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Username')).toBeVisible();
  },
};

export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radiogroup')).toHaveAttribute('aria-required', 'true');
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    for (const radio of canvas.getAllByRole('radio')) await expect(radio).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true, value: { method: 'saved', credential: 'cred-pune' } },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('radio', { name: /Mumbai GSTIN/ }));
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/** The value must be one of the two shapes. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { value: { method: 'upload' } as never },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('alert')).toBeVisible();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'ConnectionForm', kind: 'props', path: '/value' }),
    );
  },
};
