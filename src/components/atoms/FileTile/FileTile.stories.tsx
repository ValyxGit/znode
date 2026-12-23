import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, waitFor } from 'storybook/test';
import { FileTile } from './FileTile';

const figma = (node: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=${node}` },
});

const meta = {
  component: FileTile,
  args: { name: 'project-data.csv', details: '1 record', onError: fn() },
} satisfies Meta<typeof FileTile>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: figma('17021-31'),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('project-data.csv')).toBeVisible();
    await expect(canvas.getByText('1 record')).toBeVisible();
  },
};

/** The host gives a link when the file can be downloaded. */
export const WithDownload: Story = {
  parameters: figma('17021-31'),
  args: { downloadUrl: 'data:text/csv,project,amount' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Download project-data.csv' })).toHaveAttribute('download');
  },
};

/** 320px wide: a long name is cut before its extension, and hovering shows it in full. */
export const LongName: Story = {
  args: { name: 'Customer ledger Q2 final reviewed by finance team.xlsx', details: '482 KB | 1,208 rows' },
  play: async ({ args, canvasElement, userEvent }) => {
    const tile = canvasElement.querySelector<HTMLElement>('[data-slot="file-tile"]')!;
    const stem = tile.querySelector<HTMLElement>('[data-file-stem]')!;
    await expect(tile.offsetWidth).toBe(320);
    await expect(stem.scrollWidth).toBeGreaterThan(stem.clientWidth);
    await userEvent.hover(tile);
    await expect(await screen.findByRole('tooltip')).toHaveTextContent(args.name);
    await waitFor(() => expect(document.querySelector('[data-slot="file-name-tooltip"]')).toBeVisible());
  },
};

/** One compact line, as attachments in an email. */
export const Chip: Story = {
  args: { name: 'statement-q4.pdf', details: '482 KB', appearance: 'chip' },
};

/** `name` is required. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { name: undefined as never },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(expect.objectContaining({ component: 'FileTile', kind: 'props' }));
  },
};
