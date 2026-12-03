import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { StatusFilterPopover } from "@/molecules/StatusFilterPopover";

const options = ["Matched", "Short credit", "No credit found", "Needs review"];

function FilterDemo() {
  const [selected, setSelected] = useState(options);
  return (
    <div className="flex items-center gap-2 text-p-sm">
      Status
      <StatusFilterPopover options={options} selected={selected} onApply={setSelected} />
      <span className="text-muted-foreground">({selected.length} selected)</span>
    </div>
  );
}

const meta: Meta<typeof FilterDemo> = {
  title: "Composites/Grid status filter",
  component: FilterDemo,
};

export default meta;
type Story = StoryObj<typeof FilterDemo>;

export const Default: Story = {};