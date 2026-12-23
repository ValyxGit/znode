import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, waitFor } from 'storybook/test';
import { MatchingRules } from './MatchingRules';

const figma = (node: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=${node}` },
});

const columns = [
  { value: 'document-number', label: 'Document Number' },
  { value: 'reference', label: 'Reference' },
  { value: 'invoice-number', label: 'Invoice Number' },
  { value: 'narration', label: 'Narration' },
];

const meta = {
  component: MatchingRules,
  args: {
    fieldName: 'matchingRules',
    leftLabel: 'Your reference column',
    rightLabel: 'Customer’s reference column',
    leftOptions: columns,
    rightOptions: columns,
    value: [{ value: 'rule-1', enabled: true, left: 'document-number', right: 'reference' }],
    coverage: { 'rule-1': 'Coverage · 0 of 318 your rows · 0 of 466 customer rows' },
    summary: 'Active rules link 0 of 318 of your rows and 0 of 466 customer rows.',
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof MatchingRules>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Figma "Matching rules / Editable". The heading and the footer buttons belong to the host's card. */
export const Default: Story = {
  parameters: figma('17336-11345'),
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('button', { name: 'Delete Rule 1' })).toBeDisabled();
    await userEvent.click(canvas.getByRole('button', { name: 'Add rule' }));
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'matchingRules',
      component: 'MatchingRules',
      value: [
        { value: 'rule-1', enabled: true, left: 'document-number', right: 'reference' },
        { value: 'rule-2', enabled: true, left: '', right: '' },
      ],
      trigger: 'commit',
      valid: false,
      issues: [
        { path: '/1/left', message: 'Rule 2: choose Your reference column.' },
        { path: '/1/right', message: 'Rule 2: choose Customer’s reference column.' },
      ],
    });
    const rule2 = canvas.getByRole('region', { name: 'Rule 2' });
    await userEvent.click(canvas.getAllByRole('combobox', { name: 'Your reference column' })[1]);
    await userEvent.click(await screen.findByRole('option', { name: 'Invoice Number' }));
    // The page stays hidden from role queries until the first menu has closed.
    await userEvent.click((await canvas.findAllByRole('combobox', { name: 'Customer’s reference column' }))[1]);
    await userEvent.click(await screen.findByRole('option', { name: 'Narration' }));
    await expect(rule2).toHaveTextContent('Invoice Number');
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'matchingRules',
      component: 'MatchingRules',
      value: [
        { value: 'rule-1', enabled: true, left: 'document-number', right: 'reference' },
        { value: 'rule-2', enabled: true, left: 'invoice-number', right: 'narration' },
      ],
      trigger: 'commit',
      valid: true,
    });
  },
};

/** Two rules. The grip moves a rule with the arrow keys (or by dragging); the move is announced. */
export const WithValue: Story = {
  args: {
    value: [
      { value: 'rule-1', enabled: true, left: 'document-number', right: 'reference' },
      { value: 'rule-2', enabled: false, left: 'invoice-number', right: 'narration' },
    ],
  },
  play: async ({ args, canvas, userEvent }) => {
    canvas.getByRole('button', { name: 'Reorder Rule 2' }).focus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        value: [
          { value: 'rule-2', enabled: false, left: 'invoice-number', right: 'narration' },
          { value: 'rule-1', enabled: true, left: 'document-number', right: 'reference' },
        ],
      }),
    );
    await expect(canvas.getByText('Rule 2 moved to position 1 of 2.')).toBeInTheDocument();
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Reorder Rule 1' })).toHaveFocus());
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Rule 1' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        value: [expect.objectContaining({ value: 'rule-2', enabled: true }), expect.anything()],
      }),
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Delete Rule 2' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: [expect.objectContaining({ value: 'rule-2' })] }),
    );
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Add rule' })).toHaveFocus());
  },
};

/** Switching off the only rule leaves nothing to match on, which a required field reports. */
export const Required: Story = {
  args: { label: 'Matching rules', required: true },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Rule 1' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ valid: false }));
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox', { name: 'Rule 1' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'Add rule' })).toBeDisabled();
    await expect(canvas.getByRole('combobox', { name: 'Your reference column' })).toBeDisabled();
  },
};

/** Figma "Matching rules / Confirmed": each rule's columns as text and its status. */
export const ReadOnly: Story = {
  parameters: figma('17336-11401'),
  args: { readOnly: true, summary: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('region', { name: 'Rule 1' })).toHaveTextContent('Active');
    await expect(canvas.getByText('Document Number')).toBeInTheDocument();
    await expect(canvas.queryByRole('button')).not.toBeInTheDocument();
    await expect(canvas.queryByRole('combobox')).not.toBeInTheDocument();
  },
};

export const InvalidProps: Story = {
  tags: ['invalid-props'],
  // The pickers need at least one column each.
  args: { leftOptions: [] },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(expect.objectContaining({ kind: 'props', path: '/leftOptions' }));
  },
};
