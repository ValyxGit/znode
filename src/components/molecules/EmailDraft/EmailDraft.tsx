import { useId, useRef, useState } from 'react';
import { InputBase } from '@/components/atoms/Input';
import { SelectBase, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/atoms/Select';
import { TextareaBase } from '@/components/atoms/Textarea';
import { FieldFrame, defineComponent, type ValueIssue } from '@/contract';
import {
  EmailDraftPropsSchema,
  EmailDraftValueSchema,
  emailDraftMeta,
  type EmailDraftValue,
} from './EmailDraft.schema';

const EMPTY: EmailDraftValue = { recipient: '', subject: '', message: '' };

export const EmailDraft = defineComponent({
  name: 'EmailDraft',
  tier: 'molecule',
  category: 'field',
  propsSchema: EmailDraftPropsSchema,
  valueSchema: EmailDraftValueSchema,
  meta: emailDraftMeta,
  isEmpty: (value) => !value.recipient && !value.subject.trim() && !value.message.trim(),
  validateValue: (value, { required, recipientOptions }): ValueIssue[] => {
    const issues: ValueIssue[] = [];
    if (value.recipient && !recipientOptions.some((option) => option.value === value.recipient))
      issues.push({ path: '/recipient', message: 'Choose one of the listed contacts.' });
    if (!required) return issues;
    if (!value.recipient) issues.push({ path: '/recipient', message: 'Choose a recipient.' });
    if (!value.subject.trim()) issues.push({ path: '/subject', message: 'Enter a subject.' });
    if (!value.message.trim()) issues.push({ path: '/message', message: 'Enter a message.' });
    return issues;
  },
  render: function EmailDraftView({ props, ctx }) {
    const { label, description, required, disabled, readOnly, recipientOptions, tags } = props;
    const id = useId();
    const [value, setValue] = useState<EmailDraftValue>(() => ({ ...EMPTY, ...props.value }));
    const committed = useRef(value);

    function change(patch: Partial<EmailDraftValue>, trigger: 'input' | 'commit') {
      if (readOnly) return;
      const next = { ...value, ...patch };
      setValue(next);
      if (trigger === 'commit') committed.current = next;
      ctx.emit(next, trigger);
    }

    function commit() {
      if (committed.current === value) return;
      committed.current = value;
      ctx.emit(value, 'commit');
    }

    const rowLabel = 'w-14 shrink-0 text-p-sm text-muted-foreground';

    return (
      <FieldFrame
        label={label}
        description={description}
        required={required}
        labelId={`${id}-label`}
        descriptionId={`${id}-description`}
      >
        {tags && tags.length > 0 && (
          <ul aria-label="Covers" className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <li
                key={tag}
                className="rounded-chip border border-neutral-200 bg-neutral-100 px-1.5 py-0.5 text-p-xs text-neutral-700"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}
        <div
          role="group"
          aria-labelledby={label ? `${id}-label` : undefined}
          aria-describedby={description ? `${id}-description` : undefined}
          className="rounded-control border border-border bg-background"
        >
          <div className="flex min-w-0 items-center gap-3 border-b border-border px-3 py-1">
            <label htmlFor={`${id}-to`} className={rowLabel}>
              To
            </label>
            <SelectBase
              value={value.recipient}
              disabled={disabled}
              required={required}
              open={readOnly ? false : undefined}
              onValueChange={(recipient) => change({ recipient }, 'commit')}
            >
              <SelectTrigger
                id={`${id}-to`}
                aria-readonly={readOnly || undefined}
                className="h-8 min-w-0 flex-1 border-transparent shadow-none"
              >
                <SelectValue placeholder="Choose a contact" />
              </SelectTrigger>
              <SelectContent>
                {recipientOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </SelectBase>
          </div>
          <div className="flex min-w-0 items-center gap-3 border-b border-border px-3 py-1">
            <label htmlFor={`${id}-subject`} className={rowLabel}>
              Subject
            </label>
            <InputBase
              id={`${id}-subject`}
              className="h-8 flex-1 border-transparent bg-transparent px-2 shadow-none"
              value={value.subject}
              disabled={disabled}
              readOnly={readOnly}
              required={required}
              onChange={(event) => change({ subject: event.currentTarget.value }, 'input')}
              onBlur={commit}
            />
          </div>
          <TextareaBase
            aria-label="Message"
            className="field-sizing-content max-h-[clamp(12rem,42dvh,21rem)] min-h-40 overflow-y-auto border-0 bg-transparent px-4 py-3 shadow-none focus-visible:ring-0"
            value={value.message}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            onChange={(event) => change({ message: event.currentTarget.value }, 'input')}
            onBlur={commit}
          />
        </div>
      </FieldFrame>
    );
  },
});
