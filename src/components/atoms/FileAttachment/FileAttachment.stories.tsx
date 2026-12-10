import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { FileAttachment } from './FileAttachment';

const figma = (node: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=${node}` },
});

const meta = {
  component: FileAttachment,
  args: { name: 'project-data.csv', details: '1 record', onError: fn() },
} satisfies Meta<typeof FileAttachment>;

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
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'FileAttachment', kind: 'props' }),
    );
  },
};
