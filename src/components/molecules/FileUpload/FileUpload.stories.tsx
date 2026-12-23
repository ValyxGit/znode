import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { FileUpload } from './FileUpload';

const figma = (node: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=${node}` },
});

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
  parameters: figma('17021-1053'),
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
    await expect(canvas.getByText('CSV or PDF · Up to 10 MB')).toBeVisible();
  },
};

/** The host checked the file and returns the result as `validation`. */
export const Validated: Story = {
  parameters: figma('17021-1068'),
  args: {
    label: 'Add a data source',
    accept: '.csv',
    maxSize: 1024 * 1024,
    dropLabel: 'Drop CSV here',
    replaceLabel: 'Replace CSV',
    value: [{ name: 'project-data.csv', size: 37, type: 'text/csv' }],
    validation: { status: 'valid', message: 'CSV validated', details: '1 record' },
  },
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText('1 record')).toBeVisible();
    await expect(canvas.getByText('CSV validated')).toBeVisible();
    await expect(canvas.getByText('Replace CSV')).toBeVisible();
    const file = new File(['project,amount\nCedar,10'], 'project-data-v2.csv', { type: 'text/csv' });
    await userEvent.upload(canvas.getByLabelText('Add a data source', { selector: 'input' }), file);
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: [{ name: 'project-data-v2.csv', size: file.size, type: 'text/csv', file }] }),
    );
  },
};

export const Invalid: Story = {
  args: {
    value: [{ name: 'hdfc-jan.csv', size: 2_048, type: 'text/csv' }],
    validation: { status: 'invalid', message: 'Column "amount" is missing.' },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Column "amount" is missing.')).toBeVisible();
  },
};

/** A file already chosen (for example in an earlier turn) arrives as data without the File. */
export const WithValue: Story = {
  args: { value: [{ name: 'icici-q4.pdf', size: 482_133, type: 'application/pdf' }] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('icici-q4.pdf')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Remove icici-q4.pdf' })).toBeVisible();
    await expect(canvas.getByText('Drop a file here or browse')).toBeVisible();
  },
};

/**
 * With `upload` (set by the backend) the file is sent as soon as it is picked; the value then carries the stored
 * document's `id` instead of the File. The endpoint is mocked here.
 */
export const Uploads: Story = {
  args: {
    fieldName: 'ourLedger',
    label: 'Our ledger',
    accept: '.csv,.xlsx',
    upload: { href: '/aiWorkflow/documents/upload', method: 'POST' },
  },
  beforeEach: () => {
    const real = globalThis.fetch;
    globalThis.fetch = (async () => {
      await new Promise((resolve) => setTimeout(resolve, 300));
      const body = { error: null, message: 'File uploaded', data: { id: 'aiwfdoc_3f9c', name: 'ours.csv' } };
      return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }) as typeof fetch;
    return () => {
      globalThis.fetch = real;
    };
  },
  play: async ({ args, canvas, userEvent }) => {
    const file = new File(['date,amount\n2026-01-02,1200'], 'ours.csv', { type: 'text/csv' });
    await userEvent.upload(canvas.getByLabelText('Our ledger'), file);
    await expect(canvas.getByText('Reading the file…')).toBeVisible();
    await waitFor(() =>
      expect(args.onChange).toHaveBeenLastCalledWith({
        fieldName: 'ourLedger',
        component: 'FileUpload',
        value: [{ name: 'ours.csv', size: file.size, type: 'text/csv', id: 'aiwfdoc_3f9c' }],
        trigger: 'commit',
        valid: true,
      }),
    );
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

/** A file over `maxSize` is left out with a message; the files already chosen stay. */
export const TooLarge: Story = {
  args: {
    label: 'Customer ledger',
    accept: '.csv,.xls,.xlsx',
    maxSize: 1024,
    value: [{ name: 'Customer ledger Q2.xlsx', size: 900, type: '' }],
  },
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByLabelText('Customer ledger', { selector: 'input' });
    await userEvent.upload(input, new File(['x'.repeat(2048)], 'Customer ledger Q3.csv', { type: 'text/csv' }));
    await expect(canvas.getByText('Customer ledger Q3.csv is too large. Choose a file up to 1 KB.')).toBeVisible();
    await expect(canvas.getByText('Customer ledger Q2.xlsx')).toBeVisible();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText(/Bank statement/)).toBeRequired();
    await expect(canvas.getByText('CSV or PDF · Up to 10 MB')).toBeVisible();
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
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'FileUpload', kind: 'props', path: '/maxSize' }),
    );
  },
};
