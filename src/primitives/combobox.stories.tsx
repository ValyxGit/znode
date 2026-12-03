import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Combobox } from "./combobox";

const options = [
  { value: "acme", label: "Acme Corp" },
  { value: "globex", label: "Globex" },
  { value: "initech", label: "Initech" },
];

const meta = {
  title: "Atoms/Combobox",
  component: Combobox,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
  argTypes: {
    placeholder: { control: "text" },
    searchPlaceholder: { control: "text" },
    emptyText: { control: "text" },
  },
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof Combobox>;

export const Playground: Story = {
  render: function Render() {
    const [value, setValue] = useState<string[]>(["acme"]);
    return (
      <Combobox
        className="max-w-xs"
        options={options}
        value={value}
        onChange={setValue}
        placeholder="Customers"
      />
    );
  },
};
