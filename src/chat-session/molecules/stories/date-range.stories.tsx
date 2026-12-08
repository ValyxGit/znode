import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { DateRangePicker } from '@/chat-session/organisms/DateRangePicker';

const meta = {
  title: 'Chat session/Organisms/DateRangePicker',
  id: 'molecules-chat-session-molecules-date-range',
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const PresetsAndCustom: Story = {
  name: 'Presets and custom range',
  render: () => (
    <div className="mx-auto max-w-lg">
      <DateRangePicker
        title="Reporting period"
        presets={[
          { id: 'last-month', label: 'Last month', start: '2026-10-01', end: '2026-10-31' },
          { id: 'last-quarter', label: 'Last quarter', start: '2026-07-01', end: '2026-09-30' },
        ]}
        onAnswer={fn()}
        onOther={fn()}
      />
    </div>
  ),
};
