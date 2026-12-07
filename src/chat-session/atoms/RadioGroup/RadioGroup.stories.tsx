import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { RadioGroup } from './RadioGroup';

const meta = {
  title: 'Chat session/Atoms/radio-group',
  component: RadioGroup,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: ' Vertical radio list for guided branches.',
      },
    },
  },
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof RadioGroup>;

export const Playground: Story = {
  render: function Render() {
    const [value, setValue] = useState('portal');
    return (
      <RadioGroup
        label="Data source"
        value={value}
        onChange={setValue}
        options={[
          { value: 'portal', label: 'Income Tax Portal' },
          { value: 'upload', label: 'Upload statement' },
        ]}
      />
    );
  },
};
