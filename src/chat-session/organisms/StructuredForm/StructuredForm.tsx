import { useId, type ReactNode, type RefObject } from 'react';
import { Mail01Icon } from '@hugeicons-pro/core-stroke-standard';
import { Button } from '@/primitives/button';
import { CardIcon } from '@/primitives/card-icon';
import { Input } from '@/primitives/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/primitives/select';
import { Textarea } from '@/primitives/textarea';
import { ChatCardSurface } from '@/chat-session/atoms/ChatCardSurface';
import { useChatBlockDiagnostics } from '@/chat-session/protocol/ChatBlockDiagnosticsContext';
import { validateChatProps } from '@/chat-session/protocol/validateChatProps';
import { StructuredFormLlmPropsSchema, type StructuredFormProps } from './StructuredForm.schema';

export type StructuredFormDraft = StructuredFormProps['draft'];
export type StructuredFormRecipient = StructuredFormProps['recipients'][number];

export function StructuredForm(props: StructuredFormProps) {
  const diagnostics = useChatBlockDiagnostics();
  validateChatProps(StructuredFormLlmPropsSchema, props, 'StructuredForm', StructuredFormLlmPropsSchema, diagnostics);
  const {
    title = 'Structured form',
    heading,
    draft,
    recipients,
    coveredItems,
    sendLabel = 'Submit',
    footerHint,
    canSend,
    onChange,
    onAnswer,
  } = props;

  const recipientId = useId();
  const subjectId = useId();
  const recipient = recipients.find(({ id }) => id === draft.contactId);
  const sendEnabled = canSend ?? Boolean(recipient && draft.subject.trim() && draft.message.trim());

  return (
    <ChatCardSurface as="section" density="padded" aria-label={title} className="space-y-3">
      <div className="flex min-w-0 items-center gap-3">
        <CardIcon icon={Mail01Icon} />
        <h3
          ref={heading as RefObject<HTMLHeadingElement> | undefined}
          tabIndex={heading ? -1 : undefined}
          className="min-w-0 break-words text-p-sm font-medium outline-none"
        >
          {title}
        </h3>
      </div>
      {coveredItems ? <div className="space-y-2">{coveredItems as ReactNode}</div> : null}
      <div className="rounded-control border border-border">
        <div className="flex min-w-0 items-center gap-3 border-b border-border px-3 py-1.5">
          <label htmlFor={recipientId} className="w-14 shrink-0 text-p-sm text-muted-foreground">
            To<span className="sr-only"> recipient</span>
          </label>
          <Select value={draft.contactId} onValueChange={(contactId) => onChange({ contactId })}>
            <SelectTrigger id={recipientId} aria-label="Recipient" className="h-9 min-w-0 flex-1">
              <SelectValue placeholder="Choose a contact" />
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
        <label htmlFor={subjectId} className="flex min-w-0 items-center gap-3 border-b border-border px-3 py-1.5">
          <span className="w-14 shrink-0 text-p-sm text-muted-foreground">Subject</span>
          <Input
            id={subjectId}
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
          {footerHint ?? (recipient ? `Ready to send to ${recipient.label}.` : 'Choose a recipient to continue.')}
        </p>
        <Button type="button" variant="primary" disabled={!sendEnabled} onClick={onAnswer}>
          {sendLabel}
        </Button>
      </div>
    </ChatCardSurface>
  );
}
