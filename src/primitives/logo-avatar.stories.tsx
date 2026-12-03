import type { Meta, StoryObj } from "@storybook/react";
import { LogoAvatar } from "./logo-avatar";
import { atomMeta } from "@/storybook/atomMeta";

const meta: Meta<typeof LogoAvatar> = atomMeta(LogoAvatar, "LogoAvatar", {
  args: { domain: "stripe.com", fallback: "S", size: 32 },
  argTypes: {
    domain: { control: "text" },
    fallback: { control: "text" },
    size: { control: { type: "number", min: 16, max: 64 } },
    transparent: { control: "boolean" },
  },
});

export default meta;
type Story = StoryObj<typeof LogoAvatar>;

export const Playground: Story = {};
export const Monogram: Story = { args: { domain: "unknown.example", fallback: "?", size: 32 } };