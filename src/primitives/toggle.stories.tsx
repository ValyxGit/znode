import type { Meta, StoryObj } from "@storybook/react";
import { Toggle } from "./toggle";
import { atomMeta } from "@/storybook/atomMeta";

const meta: Meta<typeof Toggle> = atomMeta(Toggle, "Toggle", {
  args: { children: "Compare ledger", defaultPressed: false },
  argTypes: {
    defaultPressed: { control: "boolean" },
    disabled: { control: "boolean" },
    children: { control: "text" },
  },
});

export default meta;
type Story = StoryObj<typeof Toggle>;

export const Playground: Story = {};
export const Pressed: Story = { args: { defaultPressed: true } };