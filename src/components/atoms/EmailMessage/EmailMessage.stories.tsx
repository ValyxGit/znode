import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { EmailMessage } from './EmailMessage';

const meta = {
  component: EmailMessage,
  args: {
    subject: 'Re: Payment follow-up for INV-2041',
    senderName: 'Priya Sharma',
    senderEmail: 'priya@juniper.example',
    received: '12 Aug 2026, 10:42',
    message:
      'Hi,\n\nThanks for the reminder. We will clear INV-2041 by 20 August.\nThe remittance advice will follow the payment.\n\nRegards,\nPriya',
    onError: fn(),
  },
} satisfies Meta<typeof EmailMessage>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Design repo "Collections activity": a customer's reply, quoted in the card. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const email = canvas.getByRole('article', { name: 'Re: Payment follow-up for INV-2041' });
    await expect(email).toHaveTextContent('Priya Sharma · priya@juniper.example · 12 Aug 2026, 10:42');
    await expect(email).toHaveTextContent('by 20 August');
  },
};

/** Only the subject and body: no sender line. */
export const SubjectAndBody: Story = {
  args: { senderName: undefined, senderEmail: undefined, received: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText(/·/)).not.toBeInTheDocument();
  },
};

export const InvalidProps: Story = {
  tags: ['invalid-props'],
  // The subject can't be empty.
  args: { subject: '' },
  play: async ({ args, canvasElement }) => {
    await expect(canvasElement.firstElementChild).toBeEmptyDOMElement();
    await expect(args.onError).toHaveBeenCalledWith(expect.objectContaining({ kind: 'props', path: '/subject' }));
  },
};
