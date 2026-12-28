import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { ButtonBase } from '@/components/atoms/Button';
import { CardIconBase } from '@/components/atoms/CardIcon';
import { FileTileBase } from '@/components/atoms/FileTile';
import { InputBase } from '@/components/atoms/Input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/atoms/Popover';
import { SelectBase, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/atoms/Select';
import { RecipientInput, recipientIssues } from '@/components/molecules/RecipientInput';
import { RichTextEditor, isBlankHtml, resolveVariables, textToHtml } from '@/components/molecules/RichTextEditor';
import { FieldFrame, defineComponent, type ValueIssue } from '@/contract';
import {
  EmailDraftPropsSchema,
  EmailDraftValueSchema,
  emailDraftMeta,
  type EmailDraftProps,
  type EmailDraftValue,
} from './EmailDraft.schema';
import {
  BriefcaseIcon,
  CancelIcon,
  Icon,
  type IconData,
  MagicWandIcon,
  MailIcon,
  ParagraphSpacingIcon,
  PencilIcon,
  SparklesIcon,
} from '@/icons';

type Full = EmailDraftValue & { cc: string[]; bcc: string[]; attachments: string[] };
type Mode = { kind: 'template' } | { kind: 'preview' | 'edit'; recipient: string };
type ImproveIcon = NonNullable<NonNullable<EmailDraftProps['improveOptions']>[number]['icon']>;

const improveIcons: Record<ImproveIcon, IconData> = {
  shorten: ParagraphSpacingIcon,
  rewrite: PencilIcon,
  professional: BriefcaseIcon,
  magic: MagicWandIcon,
};

/** Figma "Email builder": the 13px "Cc/Bcc"-style text buttons at the end of the To line. */
const lineButton = 'h-8 px-3 text-p-sm font-medium text-neutral-700 dark:text-foreground';
/** Each line of the box is 48px with a divider: 24px content and 12px padding. */
const lineInput =
  'h-6 rounded-none border-0 bg-transparent py-0 ps-px pe-0 text-neutral-700 focus-visible:ring-0 disabled:bg-transparent dark:text-foreground';

function initialValue(props: EmailDraftProps): Full {
  return {
    to: [],
    subject: '',
    ...props.value,
    // Plain text from JSON is sent back as the HTML the editor shows, even if the body is never touched.
    message: textToHtml(props.value?.message ?? ''),
    cc: props.value?.cc ?? [],
    bcc: props.value?.bcc ?? [],
    attachments: props.value?.attachments ?? props.attachments?.map((attachment) => attachment.value) ?? [],
  };
}

/** The subject shows variables by label, `{{Project}}`, like the chips in the body, and stores them by name. */
function subjectForDisplay(subject: string, variables: readonly { value: string; label: string }[] = []): string {
  return subject.replace(/\{\{\s*([A-Za-z0-9_.-]+)\s*\}\}/g, (match, name: string) => {
    const variable = variables.find((item) => item.value === name);
    return variable ? `{{${variable.label}}}` : match;
  });
}

function subjectFromDisplay(text: string, variables: readonly { value: string; label: string }[] = []): string {
  return text.replace(/\{\{([^{}]+)\}\}/g, (match, name: string) => {
    const wanted = name.trim().toLowerCase();
    const variable = variables.find((item) => item.label.toLowerCase() === wanted);
    return variable ? `{{${variable.value}}}` : match;
  });
}

/** Arrow keys move between the items of an open menu. */
function moveInMenu(event: KeyboardEvent<HTMLElement>) {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  event.preventDefault();
  const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]')];
  const index = items.indexOf(document.activeElement as HTMLElement);
  const step = event.key === 'ArrowDown' ? 1 : -1;
  items[(index + step + items.length) % items.length]?.focus();
}

/**
 * An email to check before the host sends it (Figma "Email builder"): To with Cc/Bcc, subject, a rich-text
 * body, attachments, and an Improve menu whose result comes back as `revision`. With `recipients` it is one
 * shared email: `variables` fill in per recipient, Preview shows a recipient's copy, and "Edit this email"
 * gives one recipient their own version. Never submits.
 */
export const EmailDraft = defineComponent({
  name: 'EmailDraft',
  tier: 'organism',
  category: 'field',
  propsSchema: EmailDraftPropsSchema,
  valueSchema: EmailDraftValueSchema,
  meta: emailDraftMeta,
  isEmpty: (value) =>
    value.to.length === 0 &&
    !value.cc?.length &&
    !value.bcc?.length &&
    !value.subject.trim() &&
    isBlankHtml(value.message),
  validateValue: (value, { required, recipients, recipientRoles }): ValueIssue[] => {
    const issues: ValueIssue[] = [
      ...recipientIssues(value.to, recipientRoles, '/to'),
      ...recipientIssues(value.cc ?? [], recipientRoles, '/cc'),
      ...recipientIssues(value.bcc ?? [], recipientRoles, '/bcc'),
    ];
    if (!required) return issues;
    if (!recipients?.length && value.to.length === 0) issues.push({ path: '/to', message: 'Add a recipient.' });
    if (!value.subject.trim()) issues.push({ path: '/subject', message: 'Enter a subject.' });
    if (isBlankHtml(value.message)) issues.push({ path: '/message', message: 'Enter a message.' });
    return issues;
  },
  render: function EmailDraftView({ props, ctx }) {
    const {
      label,
      description,
      required,
      disabled,
      readOnly,
      contactOptions,
      recipientRoles,
      improveOptions,
      revision,
      attachments,
      variables,
      recipients,
      recipientsLabel = 'Each recipient',
    } = props;
    const id = useId();
    const [value, setValue] = useState<Full>(() => initialValue(props));
    const valueRef = useRef(value);
    const committedSubject = useRef(value.subject);
    const [copies, setCopies] = useState(() => value.cc.length > 0 || value.bcc.length > 0);
    const [mode, setMode] = useState<Mode>({ kind: 'template' });
    const [improveOpen, setImproveOpen] = useState(false);
    const locked = Boolean(disabled || readOnly);
    const shared = Boolean(recipients?.length);

    function update(patch: Partial<Full>, trigger: 'input' | 'commit') {
      const next = { ...valueRef.current, ...patch };
      valueRef.current = next;
      setValue(next);
      ctx.emit(next, trigger);
    }

    // A new revision has replaced the body (RichTextEditor applies it); take its subject and clear the request.
    const seenRevision = useRef(revision?.id);
    useEffect(() => {
      if (!revision || revision.id === seenRevision.current) return;
      seenRevision.current = revision.id;
      const { improve: _done, ...rest } = valueRef.current;
      const next: Full = { ...rest, ...(revision.subject !== undefined ? { subject: revision.subject } : {}) };
      committedSubject.current = next.subject;
      valueRef.current = next;
      setValue(next);
      ctx.emit(next, 'commit');
    }, [revision, ctx]);

    const recipient = mode.kind === 'template' ? undefined : recipients?.find((item) => item.value === mode.recipient);
    const override = recipient ? value.overrides?.[recipient.value] : undefined;

    function setOverride(patch: Partial<{ subject: string; message: string }>, trigger: 'input' | 'commit') {
      if (!recipient) return;
      const overrides = valueRef.current.overrides ?? {};
      const current = overrides[recipient.value] ?? { subject: '', message: '' };
      update({ overrides: { ...overrides, [recipient.value]: { ...current, ...patch } } }, trigger);
    }

    function editThisEmail() {
      if (!recipient) return;
      if (!override) {
        setOverride(
          {
            subject: resolveVariables(value.subject, recipient.values, false),
            message: resolveVariables(value.message, recipient.values),
          },
          'commit',
        );
      }
      setMode({ kind: 'edit', recipient: recipient.value });
    }

    function backToSharedEmail() {
      if (!recipient) return;
      const { overrides = {}, ...base } = valueRef.current;
      const { [recipient.value]: _dropped, ...rest } = overrides;
      const next: Full = Object.keys(rest).length > 0 ? { ...base, overrides: rest } : base;
      valueRef.current = next;
      setValue(next);
      ctx.emit(next, 'commit');
      setMode({ kind: 'preview', recipient: recipient.value });
    }

    // Subject line: the shared subject, a recipient's preview, or their own version.
    const subjectValue =
      mode.kind === 'template'
        ? subjectForDisplay(value.subject, variables)
        : (override?.subject ?? resolveVariables(value.subject, recipient?.values ?? {}, false));
    const subjectEditable = mode.kind !== 'preview';

    const kept = attachments?.filter((attachment) => value.attachments.includes(attachment.value)) ?? [];
    const showCopiesButton = !(readOnly && value.cc.length === 0 && value.bcc.length === 0);

    // The line needs about 240px, 100px of it for the label and padding; with less, the actions go below the addresses.
    const toLine = (
      <div className="flex min-w-0 flex-wrap items-center border-b border-border pe-3">
        <div className="flex min-w-0 flex-[1_1_240px]">
          {!shared ? (
            <RecipientInput
              {...ctx.child<string[]>('to', (to) => update({ to }, 'commit'))}
              label="To"
              appearance="row"
              value={value.to}
              options={contactOptions}
              roles={recipientRoles}
              required={required}
              disabled={disabled}
              readOnly={readOnly}
            />
          ) : (
            <FieldFrame variant="row" label="To" labelId={`${id}-to`} className="flex-1 p-3">
              {mode.kind === 'template' || !recipient ? (
                <span className="min-w-0 ps-px text-p-sm leading-6 wrap-anywhere text-muted-foreground">
                  {recipientsLabel}
                </span>
              ) : recipients && recipients.length > 1 ? (
                <SelectBase
                  value={recipient.value}
                  onValueChange={(next) => setMode({ kind: 'preview', recipient: next })}
                >
                  <SelectTrigger
                    aria-labelledby={`${id}-to`}
                    className="h-6 w-auto min-w-0 border-0 px-0 text-foreground shadow-none"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {recipients.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.email}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </SelectBase>
              ) : (
                <span className="min-w-0 ps-px text-p-sm leading-6 wrap-anywhere text-foreground">
                  {recipient.email}
                </span>
              )}
            </FieldFrame>
          )}
        </div>
        <div className="ms-auto flex shrink-0 items-center gap-1">
          {showCopiesButton && (
            <ButtonBase
              type="button"
              variant="ghost"
              className={lineButton}
              aria-expanded={copies}
              aria-controls={`${id}-copies`}
              disabled={disabled}
              onClick={() => setCopies((open) => !open)}
            >
              Cc/Bcc
            </ButtonBase>
          )}
          {shared &&
            (mode.kind === 'template' ? (
              <ButtonBase
                type="button"
                variant="ghost"
                className={lineButton}
                disabled={disabled}
                onClick={() => recipients && setMode({ kind: 'preview', recipient: recipients[0]!.value })}
              >
                Preview
              </ButtonBase>
            ) : (
              <ButtonBase
                type="button"
                variant="ghost"
                className={lineButton}
                onClick={() => setMode({ kind: 'template' })}
              >
                Shared email
              </ButtonBase>
            ))}
        </div>
      </div>
    );

    const copyLines = copies && (
      <div id={`${id}-copies`}>
        {(['cc', 'bcc'] as const).map((key) => (
          <div key={key} className="flex min-w-0 border-b border-border">
            <RecipientInput
              {...ctx.child<string[]>(key, (emails) => update({ [key]: emails }, 'commit'))}
              label={key === 'cc' ? 'Cc' : 'Bcc'}
              appearance="row"
              placeholder=""
              value={value[key]}
              options={contactOptions}
              roles={recipientRoles}
              disabled={disabled}
              readOnly={readOnly}
            />
          </div>
        ))}
      </div>
    );

    const subjectLine = (
      <FieldFrame
        variant="row"
        label="Subject"
        required={required}
        htmlFor={`${id}-subject`}
        className="border-b border-border p-3"
      >
        <InputBase
          id={`${id}-subject`}
          className={lineInput}
          value={subjectValue}
          disabled={disabled}
          readOnly={readOnly || !subjectEditable}
          required={required}
          onChange={(event) => {
            const subject = event.currentTarget.value;
            if (mode.kind === 'edit') setOverride({ subject }, 'input');
            else update({ subject: subjectFromDisplay(subject, variables) }, 'input');
          }}
          onBlur={() => {
            if (mode.kind === 'edit' || committedSubject.current === valueRef.current.subject) return;
            committedSubject.current = valueRef.current.subject;
            ctx.emit(valueRef.current, 'commit');
          }}
        />
      </FieldFrame>
    );

    const improve = improveOptions && !readOnly && (
      <Popover open={improveOpen} onOpenChange={setImproveOpen}>
        <PopoverTrigger asChild>
          <ButtonBase
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Improve draft"
            aria-haspopup="menu"
            disabled={disabled}
            className="absolute end-3 top-2.5 text-brand-500"
          >
            <Icon icon={SparklesIcon} size={16} aria-hidden="true" />
          </ButtonBase>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          role="menu"
          aria-label="Improve draft"
          className="w-auto min-w-48 rounded-card border-border p-1 shadow-card"
          onKeyDown={moveInMenu}
        >
          {improveOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              role="menuitem"
              className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-chip px-2 text-start text-p-sm font-normal text-foreground outline-none hover:bg-muted focus-visible:bg-muted"
              onClick={() => {
                update({ improve: option.value }, 'commit');
                setImproveOpen(false);
              }}
            >
              <Icon
                icon={improveIcons[option.icon ?? 'magic']}
                size={16}
                aria-hidden="true"
                className="shrink-0 text-neutral-700 dark:text-foreground"
              />
              {option.label}
            </button>
          ))}
        </PopoverContent>
      </Popover>
    );

    const body = (
      <>
        {/* The shared draft stays mounted while previewing, so its undo history and revision survive. */}
        <div className="relative" hidden={mode.kind !== 'template'}>
          <RichTextEditor
            {...ctx.child<string>('message', (message, event) => update({ message }, event.trigger))}
            label="Message"
            appearance="plain"
            value={value.message}
            variables={variables}
            required={required}
            disabled={disabled}
            readOnly={readOnly}
            revision={revision && { id: revision.id, value: revision.message }}
          />
          {improve}
        </div>
        {recipient && mode.kind === 'preview' && (
          <RichTextEditor
            key={`preview-${recipient.value}`}
            {...ctx.child<string>('preview')}
            label={`Message to ${recipient.label}`}
            appearance="plain"
            readOnly
            value={override?.message ?? resolveVariables(value.message, recipient.values)}
          />
        )}
        {recipient && mode.kind === 'edit' && (
          <RichTextEditor
            key={`edit-${recipient.value}`}
            {...ctx.child<string>(`override-${recipient.value}`, (message, event) =>
              setOverride({ message }, event.trigger),
            )}
            label={`Message to ${recipient.label}`}
            appearance="plain"
            value={override?.message ?? ''}
            disabled={disabled}
            readOnly={readOnly}
          />
        )}
      </>
    );

    const attachmentStrip = kept.length > 0 && (
      <ul aria-label="Attachments" className="flex flex-wrap gap-2 border-t border-border p-3">
        {kept.map((attachment) => (
          <li key={attachment.value} className="min-w-0">
            <FileTileBase
              appearance="chip"
              name={attachment.name}
              details={attachment.details}
              downloadUrl={attachment.downloadUrl}
              actions={
                !locked && (
                  <ButtonBase
                    type="button"
                    variant="ghost"
                    aria-label={`Remove ${attachment.name}`}
                    className="p-0 text-neutral-500 hover:text-foreground active:scale-100"
                    onClick={() =>
                      update(
                        { attachments: valueRef.current.attachments.filter((item) => item !== attachment.value) },
                        'commit',
                      )
                    }
                  >
                    <Icon icon={CancelIcon} size={16} aria-hidden="true" />
                  </ButtonBase>
                )
              }
            />
          </li>
        ))}
      </ul>
    );

    const recipientAction =
      mode.kind === 'preview' && !locked ? (
        <ButtonBase type="button" variant="ghost" className="self-start" onClick={editThisEmail}>
          Edit this email
        </ButtonBase>
      ) : mode.kind === 'edit' && !locked ? (
        <ButtonBase type="button" variant="ghost" className="self-start" onClick={backToSharedEmail}>
          Use shared email
        </ButtonBase>
      ) : null;

    return (
      <FieldFrame
        variant="question"
        label={label}
        description={description}
        required={required}
        leading={<CardIconBase icon={MailIcon} className="text-neutral-700 dark:text-foreground" />}
        labelId={`${id}-label`}
        descriptionId={`${id}-description`}
      >
        <div
          role="group"
          aria-labelledby={label ? `${id}-label` : undefined}
          aria-describedby={description ? `${id}-description` : undefined}
          className="min-w-0 rounded-control border border-border bg-background"
        >
          {toLine}
          {copyLines}
          {subjectLine}
          {body}
          {attachmentStrip}
        </div>
        {recipientAction}
      </FieldFrame>
    );
  },
});
