import type { Meta, StoryObj } from "@storybook/react";
import { Skeleton } from "./skeleton";
import { atomMeta } from "@/storybook/atomMeta";

const meta: Meta<typeof Skeleton> = atomMeta(Skeleton, "Skeleton", {
  args: { className: "h-4 w-48" },
});

export default meta;
type Story = StoryObj<typeof Skeleton>;

export const Playground: Story = {};
export const MessagePlaceholder: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="max-w-md space-y-2">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
    </div>
  ),
};