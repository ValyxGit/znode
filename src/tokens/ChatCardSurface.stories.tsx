import type { Meta, StoryObj } from "@storybook/react";
import { ChatCardSurface, agentChatCard, tdsCard } from "./ChatCardSurface";
import { atomMeta } from "@/storybook/atomMeta";

const meta: Meta<typeof ChatCardSurface> = atomMeta(ChatCardSurface, "ChatCardSurface", {
  args: {
    "aria-label": "Chat surface",
    children: "In-thread content",
    density: "default",
  },
  argTypes: {
    density: { control: "select", options: ["default", "padded"] },
    as: { control: "select", options: ["div", "section", "article"] },
  },
});

export default meta;
type Story = StoryObj<typeof ChatCardSurface>;

export const Default: Story = {};
export const Padded: Story = { args: { density: "padded", children: "Padded TDS-style block" } };
export const WithUtilityClass: Story = {
  args: { className: agentChatCard, density: "default", children: "agentChatCard utility class" },
};
export const TdsStack: Story = {
  render: (args) => (
    <ChatCardSurface {...args} className={tdsCard} density="padded">
      <p className="text-p-sm font-medium">Ledger comparison</p>
      <p className="text-p-sm text-muted-foreground">Q3 FY26</p>
    </ChatCardSurface>
  ),
};