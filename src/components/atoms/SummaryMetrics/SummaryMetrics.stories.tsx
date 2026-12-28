import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { SummaryMetrics } from './SummaryMetrics';

const meta = {
  component: SummaryMetrics,
  args: {
    label: 'Totals',
    metrics: [
      { label: 'Expected', value: '18' },
      { label: 'Received', value: '12' },
      { label: 'Total difference', value: '6' },
    ],
    onError: fn(),
  },
} satisfies Meta<typeof SummaryMetrics>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    design: { type: 'figma', url: 'https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=17021-565' },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('definition')).toHaveLength(3);
    await expect(canvas.getByText('Total difference')).toBeVisible();
    await expect(canvas.getByText('6')).toBeVisible();
  },
};

/** Smaller figures without the grey panel, inside a section. */
export const Plain: Story = {
  args: {
    appearance: 'plain',
    metrics: [
      { label: 'Expected', value: '18' },
      { label: 'Received', value: '12' },
    ],
  },
};

/** A 320px screen: the figures stack, and every amount can be read in full. */
export const NarrowScreen: Story = {
  globals: { viewport: { value: 'mobile1' } },
  args: {
    metrics: [
      { label: 'Expected', value: '₹1,12,34,567.00' },
      { label: 'Received', value: '₹1,00,00,000.00' },
      { label: 'Total difference', value: '₹12,34,567.00' },
      { label: 'Matched', value: '1,204' },
    ],
  },
  play: async ({ canvas }) => {
    for (const figure of canvas.getAllByRole('definition')) {
      await expect(figure.scrollWidth).toBeLessThanOrEqual(figure.clientWidth);
      await expect(figure.clientHeight).toBeLessThan(32);
    }
  },
};

/** A 320px screen: short figures still fit side by side. */
export const NarrowScreenShortFigures: Story = {
  globals: { viewport: { value: 'mobile1' } },
  args: {
    metrics: [
      { label: 'Expected', value: '18' },
      { label: 'Received', value: '12' },
      { label: 'Difference', value: '6' },
    ],
  },
  play: async ({ canvas }) => {
    const tops = canvas.getAllByRole('definition').map((figure) => figure.getBoundingClientRect().top);
    await expect(new Set(tops).size).toBe(1);
  },
};

/** One to four figures. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { metrics: [] },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'SummaryMetrics', kind: 'props', path: '/metrics' }),
    );
  },
};
