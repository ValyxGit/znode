import type { Meta, StoryObj } from "@storybook/react";
import { Disclosure, FormGroup, StatusMessage } from "./Disclosure";
import { atomMeta } from "@/storybook/atomMeta";

const meta: Meta<typeof Disclosure> = atomMeta(Disclosure, "Disclosure", {
  args: {
    summary: "Show tool steps",
    children: "Step 1: Parse headers. Step 2: Match customer TANs.",
  },
  argTypes: {
    summary: { control: "text" },
    children: { control: "text" },
  },
});

export default meta;
type Story = StoryObj<typeof Disclosure>;

export const Default: Story = {};
export const Open: Story = { args: { defaultOpen: true } };

export const FormGroupWithStatus: Story = {
  name: "FormGroup + StatusMessage",
  render: () => (
    <FormGroup legend="Export">
      <StatusMessage role="status">3 rows selected for export.</StatusMessage>
    </FormGroup>
  ),
  parameters: { docs: { description: { story: "Chat form grouping for status regions." } } },
};