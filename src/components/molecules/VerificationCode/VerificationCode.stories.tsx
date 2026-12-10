import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { VerificationCode } from './VerificationCode';

const figma = (node: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=${node}` },
});

const meta = {
  component: VerificationCode,
  args: {
    fieldName: 'otp',
    label: 'Verification code',
    challenge: 'K7M4P',
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof VerificationCode>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: figma('17258-12248'),
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Verification code' });
    await expect(input).toHaveAttribute('autocomplete', 'one-time-code');
    await expect(input).toHaveAccessibleDescription('Reference K7M4P');
    await userEvent.type(input, '482913{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'otp',
      component: 'VerificationCode',
      value: '482913',
      trigger: 'commit',
      valid: true,
    });
  },
};

export const WithValue: Story = {
  args: { value: '482913' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toHaveValue('482913');
  },
};

/** A six-digit code: the phone keypad, and an issue until all six digits are in. */
export const FixedLength: Story = {
  args: { challenge: undefined, description: 'We sent a code to your phone ending 4821.', length: 6, numeric: true },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox'), '4829');
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ valid: false, issues: [{ path: '/', message: 'Enter all 6 characters.' }] }),
    );
  },
};

export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toBeRequired();
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true, value: '482913' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toHaveAttribute('readonly');
  },
};

/** `length` is a whole number from 1 to 12. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { length: 40 },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'VerificationCode', kind: 'props', path: '/length' }),
    );
  },
};
