import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Combobox } from "./combobox";
import { atomMeta } from "@/storybook/atomMeta";

const options = [
  { value: "acme", label: "Acme Corp" },
  { value: "globex", label: "Globex" },
  { value: "initech", label: "Initech" },
];

const meta: Meta<typeof Combobox> = atomMeta(Combobox, "Combobox", {
  argTypes: {
    placeholder: { control: "text" },
    searchPlaceholder: { control: "text" },
    emptyText: { control: "text" },
  },
});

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