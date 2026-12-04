import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentProps } from 'react';
import { useState } from 'react';
import { Label } from './label';
import { Switch } from './switch';

const meta = {
  title: 'Atoms/Chat/_reference/switch',
  component: Switch,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
  argTypes: {
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof Switch>;

function ControlledSwitch(props: ComponentProps<typeof Switch>) {
  const [checked, setChecked] = useState(props.checked ?? false);
  return <Switch {...props} checked={checked} onCheckedChange={setChecked} />;
}

export const Playground: Story = {
  render: (args) => <ControlledSwitch {...args} />,
  args: { checked: false, disabled: false, 'aria-label': 'Toggle' },
};

export const On: Story = {
  render: () => <Switch checked onCheckedChange={() => undefined} aria-label="On" />,
};

export const WithLabel: Story = {
  parameters: { controls: { disable: true } },
  render: function Render() {
    const [on, setOn] = useState(true);
    return (
      <div className="flex items-center gap-2">
        <Switch id="notify" checked={on} onCheckedChange={setOn} />
        <Label htmlFor="notify">Notify when reconciliation completes</Label>
      </div>
    );
  },
};
