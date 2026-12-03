import type { Meta, StoryObj } from "@storybook/react";
import { TdsQuestionChoices as ChoiceQuestion } from "@/molecules/tds/TdsQuestionChoices";
import type { TdsScope } from "@/features/workflows/tds";

const scope: TdsScope = {
  start: "2025-07-01",
  end: "2025-09-30",
  customerIds: [],
};

const meta: Meta<typeof ChoiceQuestion> = {
  title: "Composites/Guided question",
  component: ChoiceQuestion,
  args: {
    title: "Reconciliation scope",
    scope,
    question: "period",
    onChoose: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof ChoiceQuestion>;

export const Choice: Story = {};