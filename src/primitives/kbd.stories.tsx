import type { Meta, StoryObj } from "@storybook/react";
import { Kbd } from "./kbd";

const meta: Meta<typeof Kbd> = { title: "Atoms/Kbd", component: Kbd };
export default meta;
type Story = StoryObj<typeof Kbd>;

export const NumberedOption: Story = { render: () => <Kbd>1</Kbd> };
export const Shortcut: Story = { render: () => <Kbd>↵</Kbd> };