import { defineComponent } from '@/contract';
import { EmailMessagePropsSchema, emailMessageMeta } from './EmailMessage.schema';

/** Design repo "Collections activity" reply: the subject, a muted "sender · email · received" line, the body. */
export const EmailMessage = defineComponent({
  name: 'EmailMessage',
  tier: 'atom',
  category: 'display',
  propsSchema: EmailMessagePropsSchema,
  meta: emailMessageMeta,
  render: function EmailMessageView({ props }) {
    const { subject, senderName, senderEmail, received, message } = props;
    const byline = [senderName, senderEmail, received].filter(Boolean).join(' · ');
    return (
      <article aria-label={subject} className="flex min-w-0 flex-col gap-2 text-p-sm text-foreground">
        <h3 className="text-label break-words">{subject}</h3>
        {byline && <p className="text-description text-muted-foreground break-words">{byline}</p>}
        <p className="break-words whitespace-pre-line">{message}</p>
      </article>
    );
  },
});
