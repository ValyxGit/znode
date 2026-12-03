import type { Meta, StoryObj } from "@storybook/react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "./context-menu";

const meta: Meta = { title: "Atoms/ContextMenu" };
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <ContextMenu>
      <ContextMenuTrigger className="flex min-h-24 w-full max-w-sm items-center justify-center rounded-card border border-dashed text-p-sm text-muted-foreground">
        Right-click
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>Copy message</ContextMenuItem>
        <ContextMenuItem>Open in review</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
};