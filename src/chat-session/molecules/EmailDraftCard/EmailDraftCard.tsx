import { useId, type ReactNode, type RefObject } from 'react';
import { Mail01Icon } from '@hugeicons-pro/core-stroke-standard';
import { Button } from '@/primitives/button';
import { CardIcon } from '@/primitives/card-icon';
import { Input } from '@/primitives/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/primitives/select';
import { Textarea } from '@/primitives/textarea';
import { ChatCardSurface } from '@/chat-session/atoms/ChatCardSurface';

export type EmailDraftRecipient = { id: string; label: string };

export type EmailDraftFields = {
  contactId: string;
  subject: string;
  message: string;
};

export type EmailDraftCardProps = {
  title?: string;
  heading?: RefObject<HTMLHeadingElement>;
  draft: EmailDraftFields;
  recipients: EmailDraftRecipient[];
  /** Optional chips above the form (e.g. invoice ids). */
  coveredItems?: ReactNode;
  sendLabel?: string;
  footerHint?: string;
  canSend?: boolean;
  onChange: (patch: Partial<EmailDraftFields>) => void;
  onSend: () => void;
};

/**
 * In-thread email draft card (finance / collections pattern on valyx-dashboard).
 */
function EmailDraftCard({
  title = 'Payment follow-up draft',
  heading,
  draft,
  recipients,
  coveredItems,
  sendLabel = 'Send email',
  footerHint,
  canSend,
  onChange,
  onSend,
}: EmailDraftCardProps) {
  const recipientId = useId();
  const recipient = recipients.find(({ id }) => id === draft.contactId);
  const sendEnabled = canSend ?? Boolean(recipient && draft.subject.trim() && draft.message.trim());

  return (
    <ChatCardSurface as="section" density="padded" aria-label="Email draft" className="space-y-3">
      <div className="flex min-w-0 items-center gap-3">
        <CardIcon icon={Mail01Icon} />
        <h3
          ref={heading}
          tabIndex={heading ? -1 : undefined}
          className="min-w-0 break-words text-p-sm font-medium outline-none"
        >
          {title}
        </h3>
      </div>
      {coveredItems && (
        <div className="space-y-2">
          <h4 className="text-p-sm font-medium">Invoices covered</h4>
          {coveredItems}
        </div>
      )}
      <div className="rounded-control border border-border">
        <div className="flex min-w-0 items-center gap-3 border-b border-border px-3 py-1.5">
          <label htmlFor={recipientId} className="w-14 shrink-0 text-p-sm text-muted-foreground">
            To<span className="sr-only"> recipient</span>
          </label>
          <Select value={draft.contactId} onValueChange={(contactId) => onChange({ contactId })}>
            <SelectTrigger id={recipientId} aria-label="Recipient" className="h-9 min-w-0 flex-1">
              <SelectValue placeholder="Choose a billing contact" />
            </SelectTrigger>
            <SelectContent>
              {recipients.map((contact) => (
                <SelectItem key={contact.id} value={contact.id}>
                  {contact.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {/* eslint-disable-next-line jsx-a11y/label-has-associated-control */}
        <label className="flex min-w-0 items-center gap-3 border-b border-border px-3 py-1.5">
          <span className="w-14 shrink-0 text-p-sm text-muted-foreground">Subject</span>
          <Input
            className="h-9 flex-1 border-transparent bg-transparent px-2"
            value={draft.subject}
            onChange={(event) => onChange({ subject: event.currentTarget.value })}
          />
        </label>
        <Textarea
          aria-label="Message"
          className="min-h-40 max-h-[clamp(12rem,42dvh,21rem)] field-sizing-content overflow-y-auto border-0 bg-transparent px-5 py-4 shadow-none focus-visible:ring-0"
          value={draft.message}
          onChange={(event) => onChange({ message: event.currentTarget.value })}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-p-xs text-muted-foreground">
          {footerHint ??
            (recipient ? `Ready to send to ${recipient.label}.` : 'Choose a recipient to send this email.')}
        </p>
        <Button type="button" variant="primary" disabled={!sendEnabled} onClick={onSend}>
          {sendLabel}
        </Button>
      </div>
    </ChatCardSurface>
  );
}

EmailDraftCard.displayName = 'EmailDraftCard';

export { EmailDraftCard };
