import type { Meta, StoryObj } from "@storybook/react";
import { File01Icon } from "@hugeicons-pro/core-stroke-standard";
import { CardIcon } from "./card-icon";
import { atomMeta } from "@/storybook/atomMeta";

const meta: Meta<typeof CardIcon> = atomMeta(CardIcon, "CardIcon", {
  args: { icon: File01Icon },
});

export default meta;
type Story = StoryObj<typeof CardIcon>;

export const Playground: Story = {};