import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen } from 'storybook/test';
import { EmailDraft } from './EmailDraft';

const draft = {
  recipient: 'ravi',
  subject: 'Payment reminder: 3 invoices overdue',
  message:
    'Hi Ravi,\n\nThree invoices totalling ₹4,82,000 are now more than 30 days overdue. Could you let us know when we can expect payment?\n\nThanks,\nPriya',
};

const meta = {
  component: EmailDraft,
  args: {
    fieldName: 'reminder',
    label: 'Reminder to Acme Traders',
    recipientOptions: [
      { value: 'ravi', label: 'Ravi Kumar (Accounts)' },
      { value: 'meera', label: 'Meera Iyer (CFO)' },
    ],
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof EmailDraft>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: 'To' }));
    await userEvent.click(await screen.findByRole('option', { name: 'Meera Iyer (CFO)' }));
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'reminder',
      component: 'EmailDraft',
      value: { recipient: 'meera', subject: '', message: '' },
      trigger: 'commit',
      valid: true,
    });
  },
};

export const WithValue: Story = {
  args: {
    value: draft,
    tags: ['INV-2041', 'INV-2042', 'INV-2050'],
    description: 'Edit anything before it is sent.',
  },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Subject'), ' (2nd)');
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: { ...draft, subject: `${draft.subject} (2nd)` }, trigger: 'input' }),
    );
  },
};

/** Each missing part is reported separately in `issues`. */
export const Required: Story = {
  args: { required: true, value: { ...draft, subject: '' } },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Message'), '!');
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ valid: false, issues: [{ path: '/subject', message: 'Enter a subject.' }] }),
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true, value: draft },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Message')).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true, value: draft },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Message')).toHaveAttribute('readonly');
  },
};

/** `recipientOptions` must list at least one contact. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { recipientOptions: [] },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('alert')).toBeVisible();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'EmailDraft', kind: 'props', path: '/recipientOptions' }),
    );
  },
};
