import type { Meta, StoryObj } from "@storybook/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./card";

const meta: Meta = { title: "Atoms/Card" };
export default meta;
type Story = StoryObj;

export const InThreadBlock: Story = {
  render: () => (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle className="text-p-sm">Workflow dry run</CardTitle>
        <CardDescription>3 customers · Q3 FY26</CardDescription>
      </CardHeader>
      <CardContent className="text-p-sm">Summary content sits inside in-thread cards.</CardContent>
    </Card>
  ),
};