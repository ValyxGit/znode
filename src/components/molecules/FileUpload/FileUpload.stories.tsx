import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { FileUpload } from './FileUpload';

const meta = {
  component: FileUpload,
  args: {
    fieldName: 'statement',
    label: 'Bank statement',
    accept: '.csv,.pdf',
    maxSize: 10 * 1024 * 1024,
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof FileUpload>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const file = new File(['date,amount\n2026-01-02,1200'], 'hdfc-jan.csv', { type: 'text/csv' });
    await userEvent.upload(canvas.getByLabelText('Bank statement'), file);
    await expect(args.onChange).toHaveBeenCalledWith({
      fieldName: 'statement',
      component: 'FileUpload',
      value: [{ name: 'hdfc-jan.csv', size: file.size, type: 'text/csv', file }],
      trigger: 'commit',
      valid: true,
    });
    await expect(canvas.getByText('hdfc-jan.csv')).toBeVisible();
  },
};

/** A file already chosen (for example in an earlier turn) arrives as data without the File. */
export const WithValue: Story = {
  args: { value: [{ name: 'icici-q4.pdf', size: 482_133, type: 'application/pdf' }] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('icici-q4.pdf')).toBeVisible();
    await expect(canvas.getByText('Replace file')).toBeVisible();
  },
};

export const Multiple: Story = {
  args: {
    allowMultiple: true,
    label: 'Supporting invoices',
    dropLabel: 'Drop invoices here or browse',
    accept: 'application/pdf',
    value: [
      { name: 'INV-2041.pdf', size: 88_120, type: 'application/pdf' },
      { name: 'INV-2042.pdf', size: 91_004, type: 'application/pdf' },
    ],
  },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Remove INV-2041.pdf' }));
    await expect(args.onChange).toHaveBeenCalledWith(
      expect.objectContaining({ value: [{ name: 'INV-2042.pdf', size: 91_004, type: 'application/pdf' }] }),
    );
  },
};

export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText(/Bank statement/)).toBeRequired();
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Bank statement')).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true, value: [{ name: 'icici-q4.pdf', size: 482_133, type: 'application/pdf' }] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: /Remove/ })).toBeNull();
  },
};

/** `maxSize` is a whole number of bytes. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { maxSize: '10 MB' as never },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('alert')).toBeVisible();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'FileUpload', kind: 'props', path: '/maxSize' }),
    );
  },
};
