import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen } from 'storybook/test';
import { ResultsTable } from './ResultsTable';

const figma = (node: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=${node}` },
});

const project = (value: string, name: string, id: string, expected: number, received: number, status: string) => ({
  value,
  cells: {
    project: { text: name, description: id },
    expected: String(expected),
    received: String(received),
    difference: String(expected - received),
    status,
  },
});

const meta = {
  component: ResultsTable,
  args: {
    fieldName: 'report',
    label: 'Project data report',
    description: '01 Oct 2026 – 31 Oct 2026',
    metrics: [
      { label: 'Expected', value: '18' },
      { label: 'Received', value: '12' },
      { label: 'Total difference', value: '6' },
    ],
    searchPlaceholder: 'Search by project name or reference',
    columns: [
      { key: 'project', label: 'Project' },
      { key: 'expected', label: 'Expected', kind: 'number' },
      { key: 'received', label: 'Received', kind: 'number' },
      { key: 'difference', label: 'Difference', kind: 'number', emphasis: true },
      { key: 'status', label: 'Status' },
    ],
    rows: [
      project('juniper', 'Juniper Studio', 'PR0001', 18, 12, 'Below target'),
      project('cedar', 'Cedar Workspace', 'PR0002', 9, 9, 'Matched'),
      project('willow', 'Willow Launch', 'PR0003', 4, 6, 'Above target'),
    ],
    filters: [{ column: 'status', allLabel: 'All statuses', searchPlaceholder: 'Search statuses' }],
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof ResultsTable>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Search narrows at once and is sent as `input`. */
export const Default: Story = {
  parameters: figma('17021-565'),
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox'), 'PR0002');
    await expect(canvas.getAllByRole('row')).toHaveLength(2);
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'report',
      component: 'ResultsTable',
      value: { search: 'PR0002', filters: {} },
      trigger: 'input',
      valid: true,
    });
  },
};

/** The status filter changes the rows only on Apply. */
export const Filtered: Story = {
  parameters: figma('17254-12229'),
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Filter Status: All statuses' }));
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Matched' }));
    await expect(canvas.getAllByRole('row')).toHaveLength(4);
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    await expect(canvas.getAllByRole('row')).toHaveLength(3);
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        value: { search: '', filters: { status: ['Below target', 'Above target'] } },
        trigger: 'commit',
      }),
    );
  },
};

export const WithValue: Story = {
  args: { value: { search: 'willow', filters: {} } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('searchbox')).toHaveValue('willow');
    await expect(canvas.getAllByRole('row')).toHaveLength(2);
  },
};

/** Opening a row sends its value; edit and download sit in the header. */
export const WithActions: Story = {
  args: { allowOpenRow: true, allowEdit: true, downloadUrl: 'data:text/csv,project,expected' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open Juniper Studio PR0001' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: { search: '', filters: {}, row: 'juniper' }, trigger: 'commit' }),
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Edit report' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: { search: '', filters: {}, row: 'juniper', action: 'edit' } }),
    );
    await expect(canvas.getByRole('link', { name: 'Download report' })).toHaveAttribute('download');
  },
};

/** Just the table: no totals, search or filters. */
export const TableOnly: Story = {
  args: { metrics: undefined, allowSearch: false, filters: undefined, description: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('searchbox')).toBeNull();
    await expect(canvas.queryByRole('button', { name: /Filter/ })).toBeNull();
  },
};

/** A report always has an answer (its search and filters), so `required` never blocks it. */
export const Required: Story = {
  args: { required: true },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('searchbox'), 'x');
    await expect(args.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ valid: true }));
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('searchbox')).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true, allowOpenRow: true },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: /^Open/ })).toBeNull();
  },
};

/** Each row needs a `value`. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { rows: [{ cells: {} } as never] },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'ResultsTable', kind: 'props', path: '/rows/0/value' }),
    );
  },
};
