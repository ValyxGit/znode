import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import { RichTextEditor } from './RichTextEditor';

const figma = (node: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=${node}` },
});

const variables = [
  { value: 'recipient_name', label: 'Recipient name' },
  { value: 'project', label: 'Project' },
  { value: 'review_deadline', label: 'Review deadline' },
  { value: 'document_link', label: 'Document link' },
  { value: 'reference', label: 'Reference' },
];

const meta = {
  component: RichTextEditor,
  args: {
    fieldName: 'message',
    label: 'Message',
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof RichTextEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { placeholder: 'Write your message' },
  play: async ({ args, canvas, userEvent }) => {
    const editor = canvas.getByRole('textbox', { name: 'Message' });
    await userEvent.click(editor);
    await userEvent.keyboard('Hello');
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'message',
      component: 'RichTextEditor',
      value: '<p>Hello</p>',
      trigger: 'input',
      valid: true,
    });
    await userEvent.click(canvas.getByRole('button', { name: 'Bold' }));
    await expect(canvas.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard(' team');
    await userEvent.tab();
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: '<p>Hello<strong> team</strong></p>', trigger: 'commit' }),
    );
  },
};

/** Plain text from JSON becomes paragraphs: a blank line splits them, a newline breaks the line. */
export const WithValue: Story = {
  parameters: figma('17021-773'),
  args: {
    value:
      'Hello,\n\nThe project brief is ready. Please review the current draft by Friday and share any changes.\nYou can find the updated brief in the project folder.\n\nCould you confirm whether the brief is ready for review?\n\nThank you,\nProject team',
  },
  play: async ({ canvas }) => {
    const editor = canvas.getByRole('textbox', { name: 'Message' });
    await expect(editor.querySelectorAll('p')).toHaveLength(4);
    await expect(editor.querySelectorAll('br')).toHaveLength(2);
  },
};

/** Variables show as {{Label}} chips (Figma "Email builder / Shared template"). */
export const WithVariables: Story = {
  parameters: figma('17255-12221'),
  args: { variables, value: 'Hello {{recipient_name}} team,\n\nFor {{project}}, please reply by {{review_deadline}}.' },
  play: async ({ canvas }) => {
    const editor = canvas.getByRole('textbox', { name: 'Message' });
    await expect(editor).toHaveTextContent(
      'Hello {{Recipient name}} team,For {{Project}}, please reply by {{Review deadline}}.',
    );
    await expect(editor.querySelectorAll('[data-type="variable"]')).toHaveLength(3);
  },
};

/** Type "/" to insert a variable (Figma "Variable picker / Slash menu", 192 × 150). */
export const SlashMenu: Story = {
  parameters: figma('17255-12371'),
  args: { variables },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const editor = canvas.getByRole('textbox', { name: 'Message' });
    await userEvent.click(editor);
    await userEvent.keyboard('/');
    const body = within(canvasElement.ownerDocument.body);
    const list = await body.findByRole('listbox', { name: 'Variables' });
    await expect(within(list).getAllByRole('option')).toHaveLength(5);
    await expect(editor).toHaveAttribute('aria-activedescendant');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await waitFor(() => expect(body.queryByRole('listbox')).toBeNull());
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: '<p>{{project}} </p>', trigger: 'input' }),
    );
  },
};

/** The menu narrows as you type and Escape closes it, leaving the "/" as text. */
export const VariableSearch: Story = {
  args: { variables },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('textbox', { name: 'Message' }));
    await userEvent.keyboard('/rev');
    const body = within(canvasElement.ownerDocument.body);
    const list = await body.findByRole('listbox', { name: 'Variables' });
    await expect(
      within(list)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(['Review deadline']);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('listbox')).toBeNull());
  },
};

export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Message' })).toHaveAttribute('aria-required', 'true');
  },
};

export const Disabled: Story = {
  args: { disabled: true, value: 'Hello,' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toHaveAttribute('contenteditable', 'false');
    await expect(canvas.getByRole('button', { name: 'Bold' })).toBeDisabled();
  },
};

/** Read-only text has nothing to format, so the toolbar is hidden. */
export const ReadOnly: Story = {
  args: { readOnly: true, value: 'Hello,' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toHaveAttribute('aria-readonly', 'true');
    await expect(canvas.queryByRole('button', { name: 'Bold' })).toBeNull();
  },
};

/** A variable name with a space is not allowed. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { variables: [{ value: 'recipient name', label: 'Recipient name' }] },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'RichTextEditor', kind: 'props', path: '/variables/0/value' }),
    );
  },
};
