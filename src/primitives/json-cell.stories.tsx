import type { Meta, StoryObj } from '@storybook/react-vite';
import { JsonCell } from './json-cell';

const sample = {
  status: 'matched',
  tan: 'MUMB12345A',
  period: 'Q3',
  extra: 'note',
};

const meta = {
  title: 'Atoms/Product shell/json-cell',
  component: JsonCell,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
  args: { value: sample, previewKeys: 2, label: 'Metadata' },
  argTypes: {
    previewKeys: { control: { type: 'number', min: 1, max: 6 } },
    label: { control: 'text' },
  },
} satisfies Meta<typeof JsonCell>;

export default meta;
type Story = StoryObj<typeof JsonCell>;

export const Playground: Story = {
  render: (args) => (
    <div className="max-w-md border p-2">
      <JsonCell {...args} />
    </div>
  ),
};
export const Empty: Story = { args: { value: {} } };
