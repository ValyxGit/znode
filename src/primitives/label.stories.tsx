import type { Meta, StoryObj } from "@storybook/react";
import { Label } from "./label";
import { Input } from "./input";

const meta: Meta<typeof Label> = { title: "Atoms/Label", component: Label };
export default meta;
type Story = StoryObj<typeof Label>;

export const Default: Story = {
  render: () => (
    <div className="grid max-w-xs gap-2">
      <Label htmlFor="atom-label">Customer TAN</Label>
      <Input id="atom-label" placeholder="AAAA12345A" />
    </div>
  ),
};