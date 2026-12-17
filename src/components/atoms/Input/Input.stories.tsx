import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Input } from './Input';

const meta = {
  component: Input,
  args: {
    fieldName: 'contactName',
    label: 'Contact name',
    placeholder: 'e.g. Priya Sharma',
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Contact name' }), 'Priya');
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'contactName',
      component: 'Input',
      value: 'Priya',
      trigger: 'input',
      valid: true,
    });
    await userEvent.tab();
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: 'Priya', trigger: 'commit' }),
    );
  },
};

export const WithValue: Story = {
  args: { value: 'Priya Sharma', description: 'The person who approves payments.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toHaveValue('Priya Sharma');
  },
};

export const Email: Story = {
  args: { fieldName: 'email', label: 'Email', inputType: 'email', placeholder: 'name@company.com' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Email' }), 'priya@');
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ valid: false, issues: [{ path: '/', message: 'Enter a valid email address.' }] }),
    );
  },
};

/** Design repo "Collections schedule": a 24-hour time, sent as "HH:mm". */
export const Time: Story = {
  args: { fieldName: 'sendAt', label: 'Time (IST)', inputType: 'time', value: '09:30' },
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByLabelText('Time (IST)');
    await expect(input).toHaveAttribute('type', 'time');
    await userEvent.clear(input);
    await userEvent.type(input, '17:45');
    await expect(args.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: '17:45', valid: true }));
  },
};

export const Required: Story = {
  args: { required: true, value: 'P' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.clear(canvas.getByRole('textbox'));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: '', valid: false, issues: [{ path: '/', message: 'This field is required.' }] }),
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toBeDisabled();
  },
};

/** A read-only field takes no focus, from a click, its label or Tab, so it shows no caret or focus ring. */
export const ReadOnly: Story = {
  args: { readOnly: true, value: 'Priya Sharma' },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Contact name' });
    await expect(input).toHaveAttribute('readonly');
    await userEvent.click(input);
    await expect(input).not.toHaveFocus();
    await userEvent.click(canvas.getByText('Contact name'));
    await expect(input).not.toHaveFocus();
    await userEvent.tab();
    await expect(input).not.toHaveFocus();
  },
};

/** `fieldName` must not be empty. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { fieldName: '' },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'Input', kind: 'props', path: '/fieldName' }),
    );
  },
};
