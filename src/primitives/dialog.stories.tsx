import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "./button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./dialog";
import { atomMeta } from "@/storybook/atomMeta";

const meta: Meta<typeof Dialog> = atomMeta(Dialog, "Dialog", {
  parameters: {
    docs: {
      description: {
        component: "Compose with DialogTrigger, DialogContent, DialogTitle, and DialogDescription.",
      },
    },
  },
});

export default meta;
type Story = StoryObj;

export const Basic: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary">Open dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Rename conversation</DialogTitle>
        <DialogDescription>Enter a new title for this chat session.</DialogDescription>
      </DialogContent>
    </Dialog>
  ),
};