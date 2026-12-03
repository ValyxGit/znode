import type { Meta, StoryObj } from "@storybook/react";
import { JsonCell } from "./json-cell";
import { atomMeta } from "@/storybook/atomMeta";

const sample = { status: "matched", tan: "MUMB12345A", period: "Q3", extra: "note" };

const meta: Meta<typeof JsonCell> = atomMeta(JsonCell, "JsonCell", {
  args: { value: sample, previewKeys: 2, label: "Metadata" },
  argTypes: {
    previewKeys: { control: { type: "number", min: 1, max: 6 } },
    label: { control: "text" },
  },
});

export default meta;
type Story = StoryObj<typeof JsonCell>;

export const Playground: Story = {
  render: (args) => (
    <div className="max-w-md border p-2">
      <JsonCell {...args} />
    </div>
  ),
};
export const Empty: Story = { args: { value: {} } };