import type { Meta, StoryObj } from "@storybook/react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";

const meta: Meta = { title: "Atoms/Select" };
export default meta;
type Story = StoryObj;

export const Period: Story = {
  render: () => (
    <Select defaultValue="q3">
      <SelectTrigger className="w-56" aria-label="Statement period">
        <SelectValue placeholder="Period" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="q1">Q1 FY26</SelectItem>
        <SelectItem value="q2">Q2 FY26</SelectItem>
        <SelectItem value="q3">Q3 FY26</SelectItem>
      </SelectContent>
    </Select>
  ),
};