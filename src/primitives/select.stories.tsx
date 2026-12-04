import type { Meta, StoryObj } from '@storybook/react-vite';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';

const meta = {
  title: 'Molecules/Chat session/Atoms/select',
  parameters: {
    docs: {
      description: {
        component: 'Short enum lists. Prefer **SelectCombobox** when search is needed.',
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const StatementPeriod: Story = {
  name: 'Statement period',
  render: () => (
    <Select defaultValue="q3">
      <SelectTrigger className="w-56" aria-label="Statement period">
        <SelectValue placeholder="Period" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="q1">Q1 FY26</SelectItem>
        <SelectItem value="q2">Q2 FY26</SelectItem>
        <SelectItem value="q3">Q3 FY26</SelectItem>
      </SelectContent>
    </Select>
  ),
};
