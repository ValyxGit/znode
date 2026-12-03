import type { Meta, StoryObj } from "@storybook/react";
import { Checkbox } from "./checkbox";
import { atomMeta } from "@/storybook/atomMeta";

const meta: Meta<typeof Checkbox> = atomMeta(Checkbox, "Checkbox", {
  args: { "aria-label": "Option" },
  argTypes: {
    disabled: { control: "boolean" },
    defaultChecked: { control: "boolean" },
  },
});

export default meta;
type Story = StoryObj<typeof Checkbox>;

export const Playground: Story = {};
export const Checked: Story = { args: { defaultChecked: true, "aria-label": "Selected" } };
export const Disabled: Story = { args: { disabled: true, defaultChecked: true, "aria-label": "Locked" } };