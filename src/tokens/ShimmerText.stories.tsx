import type { Meta, StoryObj } from "@storybook/react";
import { ShimmerText } from "./ShimmerText";
import { atomMeta } from "@/storybook/atomMeta";

const meta: Meta<typeof ShimmerText> = atomMeta(ShimmerText, "ShimmerText", {
  args: { children: "Reconciling Form 26AS with ledger…" },
  argTypes: { children: { control: "text" } },
});

export default meta;
type Story = StoryObj<typeof ShimmerText>;

export const Default: Story = {};
export const Short: Story = { args: { children: "Thinking…" } };