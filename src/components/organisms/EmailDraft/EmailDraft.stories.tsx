import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import { EmailDraft } from './EmailDraft';

const figma = (node: string) => ({
  design: { type: 'figma', url: `https://www.figma.com/design/RWwPnhVDfE9scXJVjbida0/AI?node-id=${node}` },
});

const message =
  'Hello,\n\nThe project brief is ready. Please review the current draft by Friday and share any changes.\nYou can find the updated brief in the project folder.\n\nCould you confirm whether the brief is ready for review?\n\nThank you,\nProject team';

const draft = { to: ['hello@juniper.example'], subject: 'Project brief for November', message };

const improveOptions = [
  { value: 'shorten', label: 'Shorten', icon: 'shorten' as const },
  { value: 'rewrite', label: 'Rewrite', icon: 'rewrite' as const },
  { value: 'professional', label: 'Make more professional', icon: 'professional' as const },
];

const variables = [
  { value: 'recipient_name', label: 'Recipient name' },
  { value: 'project', label: 'Project' },
  { value: 'review_deadline', label: 'Review deadline' },
  { value: 'document_link', label: 'Document link' },
  { value: 'reference', label: 'Reference' },
];

const recipients = [
  {
    value: 'juniper',
    label: 'Juniper Studio',
    email: 'hello@juniper.example',
    values: {
      recipient_name: 'Juniper Studio',
      project: 'Project Atlas',
      review_deadline: 'Friday',
      document_link: 'the brief',
      reference: 'ATL-24',
    },
  },
  {
    value: 'northwind',
    label: 'Northwind',
    email: 'design@northwind.example',
    values: {
      recipient_name: 'Northwind',
      project: 'Project Beacon',
      review_deadline: 'Monday',
      document_link: 'the brief',
      reference: 'BCN-07',
    },
  },
];

const template = {
  to: [],
  subject: 'Project brief for {{project}}',
  message:
    'Hello {{recipient_name}} team,\n\nFor {{project}}, please reply by {{review_deadline}}. The draft is ready.\nOpen {{document_link}}, and use reference {{reference}}.\n\nCould you confirm whether the brief is ready for review?\n\nThank you,\nProject team',
};

const meta = {
  component: EmailDraft,
  args: {
    fieldName: 'email',
    label: 'Email to Juniper Studio',
    improveOptions,
    onChange: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof EmailDraft>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: figma('17021-773'),
  args: { value: draft },
  play: async ({ args, canvas, userEvent }) => {
    const subject = canvas.getByRole('textbox', { name: 'Subject' });
    await userEvent.type(subject, ' and December');
    await userEvent.tab();
    await expect(args.onChange).toHaveBeenLastCalledWith({
      fieldName: 'email',
      component: 'EmailDraft',
      value: {
        ...draft,
        subject: 'Project brief for November and December',
        message: expect.stringContaining('<p>Hello,</p>'),
        cc: [],
        bcc: [],
        attachments: [],
      },
      trigger: 'commit',
      valid: true,
    });
  },
};

/** A 320px screen: Cc/Bcc goes below the address, so the user can read who gets the email. */
export const NarrowScreen: Story = {
  globals: { viewport: { value: 'mobile1' } },
  args: { value: { ...draft, to: ['accounts.payable@juniper.example'] } },
  play: async ({ canvas, canvasElement }) => {
    const address = canvas.getByText('accounts.payable@juniper.example');
    await expect(address.scrollWidth).toBeLessThanOrEqual(address.clientWidth);
    await expect(getComputedStyle(address).textOverflow).toBe('clip');
    await expect(canvas.getByRole('button', { name: 'Cc/Bcc' }).getBoundingClientRect().top).toBeGreaterThanOrEqual(
      address.getBoundingClientRect().bottom,
    );
    const page = canvasElement.ownerDocument.documentElement;
    await expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth);
  },
};

/** A 320px screen: the chosen recipient's address stays clear of the buttons. */
export const NarrowScreenPreview: Story = {
  globals: { viewport: { value: 'mobile1' } },
  args: { label: 'Email to 2 recipients', value: template, variables, recipients },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Preview' }));
    const address = canvas.getByText('hello@juniper.example').getBoundingClientRect();
    await expect(
      canvas.getByRole('button', { name: 'Shared email' }).getBoundingClientRect().top,
    ).toBeGreaterThanOrEqual(address.bottom);
  },
};

/** A draft with copies opens with the Cc and Bcc lines showing. */
export const WithValue: Story = {
  args: { value: { ...draft, cc: ['studio@juniper.example'] } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Cc/Bcc' })).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('button', { name: 'Remove studio@juniper.example' })).toBeVisible();
  },
};

export const CcAndBcc: Story = {
  parameters: figma('17021-842'),
  args: { value: draft },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Cc/Bcc' }));
    await userEvent.type(canvas.getByRole('textbox', { name: 'Cc' }), 'studio@juniper.example{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: expect.objectContaining({ cc: ['studio@juniper.example'], bcc: [] }) }),
    );
  },
};

/** Design repo "TDS batch follow-up": To holds a contact role; the host finds the address when it sends. */
export const RecipientRoles: Story = {
  args: {
    value: { ...draft, to: ['primary-billing'] },
    recipientRoles: [
      { value: 'primary-billing', label: 'Primary billing contact' },
      { value: 'accounts-payable', label: 'Accounts payable' },
    ],
  },
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('button', { name: 'Remove Primary billing contact' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Cc/Bcc' }));
    await userEvent.type(canvas.getByRole('combobox', { name: 'Cc' }), 'Accounts payable{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        value: expect.objectContaining({ to: ['primary-billing'], cc: ['accounts-payable'] }),
      }),
    );
  },
};

export const Attachment: Story = {
  parameters: figma('17022-687'),
  args: { value: draft, attachments: [{ value: 'brief', name: 'brief.txt', details: '37 B' }] },
  play: async ({ args, canvas, userEvent }) => {
    await expect(within(canvas.getByRole('list', { name: 'Attachments' })).getByText('brief.txt')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Remove brief.txt' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: expect.objectContaining({ attachments: [] }), trigger: 'commit' }),
    );
    await expect(canvas.queryByRole('list', { name: 'Attachments' })).toBeNull();
  },
};

/** The sparkle offers rewrites; picking one asks the host for a `revision` (Figma "Draft improvement menu"). */
export const Improve: Story = {
  parameters: figma('17021-917'),
  args: { value: draft },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Improve draft' }));
    const menu = await within(canvasElement.ownerDocument.body).findByRole('menu', { name: 'Improve draft' });
    await expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((item) => item.textContent),
    ).toEqual(['Shorten', 'Rewrite', 'Make more professional']);
    await userEvent.click(within(menu).getByRole('menuitem', { name: 'Shorten' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: expect.objectContaining({ improve: 'shorten' }), trigger: 'commit' }),
    );
  },
};

/** One email for many recipients: variables show as chips and "/" inserts more (Figma "Shared template"). */
export const SharedTemplate: Story = {
  parameters: figma('17255-12221'),
  args: {
    label: 'Email to 2 recipients',
    value: template,
    variables,
    recipients,
    recipientsLabel: 'Project contact',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Project contact')).toBeVisible();
    const body = canvas.getByRole('textbox', { name: 'Message' });
    await expect(body.querySelectorAll('[data-type="variable"]')).toHaveLength(5);
  },
};

/** Preview fills in one recipient's values; "Edit this email" gives them their own copy (Figma "Personalised preview"). */
export const PersonalisedPreview: Story = {
  parameters: figma('17255-12289'),
  args: { label: 'Email to 2 recipients', value: template, variables, recipients },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Preview' }));
    const preview = canvas.getByRole('textbox', { name: 'Message to Juniper Studio' });
    await expect(preview).toHaveTextContent('Hello Juniper Studio team,');
    await expect(canvas.getByRole('textbox', { name: 'Subject' })).toHaveValue('Project brief for Project Atlas');
    await userEvent.click(canvas.getByRole('button', { name: 'Edit this email' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        value: expect.objectContaining({
          overrides: {
            juniper: {
              subject: 'Project brief for Project Atlas',
              message: expect.stringContaining('Hello Juniper Studio team,'),
            },
          },
        }),
      }),
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Use shared email' }));
    await waitFor(() =>
      expect(args.onChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ value: expect.not.objectContaining({ overrides: expect.anything() }) }),
      ),
    );
  },
};

export const Required: Story = {
  args: { required: true, value: { to: [], subject: '', message: '' } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Subject' })).toBeRequired();
    await expect(canvas.getByRole('textbox', { name: 'Message' })).toHaveAttribute('aria-required', 'true');
  },
};

export const Disabled: Story = {
  args: { disabled: true, value: draft },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Subject' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'Improve draft' })).toBeDisabled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true, value: draft },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Subject' })).toHaveAttribute('readonly');
    await expect(canvas.queryByRole('button', { name: 'Improve draft' })).toBeNull();
  },
};

/** A recipient that is not an email address. */
export const InvalidProps: Story = {
  tags: ['invalid-props'],
  args: { value: { to: ['juniper@'], subject: '', message: '' } },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(
      expect.objectContaining({ component: 'EmailDraft', kind: 'props', path: '/value/to/0' }),
    );
  },
};
