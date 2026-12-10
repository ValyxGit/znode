import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { RadioGroup } from './RadioGroup';

const meta = {
  component: RadioGroup,
  args: {
    fieldName: 'tone',
    label: 'Tone of the reminder',
    options: [
      { value: 'friendly', label: 'Friendly', description: 'A gentle nudge.' },
      { value: 'firm', label: 'Firm', description: 'States the due date and late fee.' },
      { value: 'final', label: 'Final notice' },
    ],
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('radio', { name: /Firm/ }));
    await expect(args.onChange).toHaveBeenCalledWith({
      fieldName: 'tone',
      component: 'RadioGroup',
      value: 'firm',
      trigger: 'commit',
      valid: true,
    });
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('radio', { name: /Final notice/ })).toHaveAttribute('aria-checked', 'true');
  },
};

export const WithValue: Story = {
  args: { value: 'friendly', description: 'You can edit the email before it is sent.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: /Friendly/ })).toHaveAttribute('aria-checked', 'true');
  },
};

export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radiogroup')).toHaveAttribute('aria-required', 'true');
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    for (const radio of canvas.getAllByRole('radio')) await expect(radio).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true, value: 'firm' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('radio', { name: /Friendly/ }));
    await expect(canvas.getByRole('radio', { name: /Firm/ })).toHaveAttribute('aria-checked', 'true');
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

/** At least two options are needed. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { options: [{ value: 'only', label: 'Only option' }] },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'RadioGroup', kind: 'props', path: '/options' }),
    );
  },
};
