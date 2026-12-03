import type { Meta, StoryObj } from "@storybook/react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataGrid } from "./data-grid";

type Row = { id: string; customer: string; status: string; amount: string };

const columns: ColumnDef<Row, unknown>[] = [
  { accessorKey: "customer", header: "Customer" },
  { accessorKey: "status", header: "Status" },
  { accessorKey: "amount", header: "TDS credit", meta: { align: "right" } },
];

const data: Row[] = [
  { id: "1", customer: "Acme Corp", status: "Matched", amount: "₹1,24,000" },
  { id: "2", customer: "Globex", status: "Short credit", amount: "₹8,200" },
  { id: "3", customer: "Initech", status: "Needs review", amount: "₹42,000" },
];

const meta: Meta = { title: "Atoms/DataGrid" };
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <DataGrid
      data={data}
      columns={columns}
      getRowId={(row) => row.id}
      maxHeight={280}
      enablePagination={false}
    />
  ),
};

export const WithRowSelection: Story = {
  render: () => (
    <DataGrid
      data={data}
      columns={columns}
      getRowId={(row) => row.id}
      enableRowSelection
      maxHeight={280}
    />
  ),
};