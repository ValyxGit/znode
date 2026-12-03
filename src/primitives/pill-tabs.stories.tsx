import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { PillTabs } from "./pill-tabs";

const meta: Meta<typeof PillTabs> = {
  title: "Atoms/PillTabs",
  component: PillTabs,
};

export default meta;
type Story = StoryObj<typeof PillTabs>;

export const CustomersSegments: Story = {
  render: function Render() {
    const [tab, setTab] = useState<"customers" | "segments">("customers");
    return (
      <PillTabs
        tabs={[
          { id: "customers", label: "Customers", count: 12 },
          { id: "segments", label: "Segments", count: 3 },
        ]}
        activeTab={tab}
        onChange={setTab}
      />
    );
  },
};