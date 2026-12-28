import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { ButtonBase } from '@/components/atoms/Button';
import { InputBase } from '@/components/atoms/Input';
import { FieldFrame, defineComponent, type ValueIssue } from '@/contract';
import { cn } from '@/lib/utils';
import { RecipientInputPropsSchema, RecipientInputValueSchema, recipientInputMeta } from './RecipientInput.schema';
import { CancelIcon, Icon } from '@/icons';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Each recipient must be an email address or the `value` of one of `roles`. Paths are under `basePath`. */
export function recipientIssues(
  recipients: readonly string[],
  roles: readonly { value: string }[] | undefined,
  basePath = '',
): ValueIssue[] {
  return recipients.flatMap((item, index) =>
    EMAIL.test(item) || roles?.some((role) => role.value === item)
      ? []
      : [
          {
            path: `${basePath}/${index}`,
            message: roles?.length ? `"${item}" is not one of the roles.` : `"${item}" is not an email address.`,
          },
        ],
  );
}

/** Split typed or pasted text into candidate addresses: commas, semicolons and whitespace separate them. */
export function splitAddresses(text: string): string[] {
  return text
    .split(/[\s,;]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

/**
 * Email addresses as chips (Figma "Email builder": 24px neutral chips with a remove ✕) and a field for more.
 * Only valid addresses become chips; anything else stays in the field with a message. Adding or removing
 * a chip commits the full list. Never submits.
 */
export const RecipientInput = defineComponent({
  name: 'RecipientInput',
  tier: 'molecule',
  category: 'field',
  propsSchema: RecipientInputPropsSchema,
  valueSchema: RecipientInputValueSchema,
  meta: recipientInputMeta,
  validateValue: (value, { maxItems, roles }): ValueIssue[] => {
    const issues = recipientIssues(value, roles);
    if (maxItems !== undefined && value.length > maxItems)
      issues.push({ path: '/', message: `Add up to ${maxItems} addresses.` });
    return issues;
  },
  render: function RecipientInputView({ props, ctx }) {
    const {
      label,
      description,
      required,
      disabled,
      readOnly,
      roles,
      placeholder = roles?.length ? 'Add role or email address' : 'Add email address',
      options,
      maxItems,
      appearance = 'boxed',
    } = props;
    const id = useId();
    const inputId = `${id}-input`;
    const errorId = `${id}-error`;
    const [value, setValue] = useState<string[]>(() => props.value ?? []);
    const [text, setText] = useState('');
    const [error, setError] = useState<string | null>(null);
    const input = useRef<HTMLInputElement>(null);
    const locked = Boolean(disabled || readOnly);
    const full = maxItems !== undefined && value.length >= maxItems;

    function update(next: string[]) {
      setValue(next);
      ctx.emit(next, 'commit');
    }

    /** A role typed by its value or its label (labels may have spaces, so the whole text is tried first). */
    function findRole(text: string) {
      const wanted = text.trim().toLowerCase();
      return roles?.find(
        (role) => !role.disabled && (role.value.toLowerCase() === wanted || role.label.toLowerCase() === wanted),
      );
    }

    function roleLabel(item: string) {
      return roles?.find((role) => role.value === item)?.label ?? item;
    }

    function add(raw: string) {
      const whole = findRole(raw.replace(/[,;\n]+$/, ''));
      const parts = whole ? [whole.value] : splitAddresses(raw);
      const recipient = (part: string) => (EMAIL.test(part) ? part : findRole(part)?.value);
      const bad = parts.filter((part) => !recipient(part));
      const next = [...value];
      for (const part of parts) {
        const item = recipient(part);
        if (item && !next.some((existing) => existing.toLowerCase() === item.toLowerCase())) next.push(item);
      }
      const over = maxItems !== undefined && next.length > maxItems;
      const kept = over ? next.slice(0, maxItems) : next;
      if (kept.length !== value.length) update(kept);
      setText(bad.join(', '));
      const kind = roles?.length ? 'an email address or a role' : 'an email address';
      if (bad.length === 1) setError(`"${bad[0]}" is not ${kind}.`);
      else if (bad.length > 1)
        setError(`Some entries are not ${roles?.length ? 'email addresses or roles' : 'email addresses'}.`);
      else setError(over ? `Add up to ${maxItems} addresses.` : null);
    }

    function remove(address: string) {
      update(value.filter((item) => item !== address));
      input.current?.focus();
    }

    function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
      if (event.key === 'Enter' || event.key === ',' || event.key === ';') {
        event.preventDefault();
        if (text.trim()) add(text);
      } else if (event.key === 'Backspace' && text === '' && value.length > 0 && !locked) {
        update(value.slice(0, -1));
      }
    }

    const row = appearance === 'row';
    const listId = options?.length || roles?.length ? `${id}-options` : undefined;
    const describedBy = [description ? `${id}-description` : '', error ? errorId : ''].filter(Boolean);

    const field = (
      <div
        className={cn(
          'flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1',
          !row &&
            'min-h-control rounded-control border border-neutral-200 bg-background px-1.5 py-[3px] transition-[border-color,box-shadow] focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20',
          !row && error && 'border-danger-500 focus-within:border-danger-500 focus-within:ring-danger-500/20',
          !row && disabled && 'bg-neutral-50',
        )}
      >
        {value.length > 0 && (
          <ul aria-label={label ? `${label} addresses` : 'Addresses'} className="flex min-w-0 flex-wrap gap-1">
            {value.map((address) => (
              <li
                key={address}
                title={roleLabel(address) === address ? undefined : address}
                className={cn(
                  'inline-flex min-h-6 max-w-full items-center gap-1 rounded-chip bg-neutral-100 py-0.5 ps-2 text-p-xs text-foreground dark:bg-muted',
                  locked ? 'pe-2' : 'pe-1',
                )}
              >
                {/* Wraps instead of truncating: the user must be able to read who gets the email. */}
                <span className="min-w-0 wrap-anywhere">{roleLabel(address)}</span>
                {!locked && (
                  <ButtonBase
                    type="button"
                    variant="ghost"
                    aria-label={`Remove ${roleLabel(address)}`}
                    className="size-4 rounded-[2px] p-0 text-neutral-500 hover:bg-transparent hover:text-foreground active:scale-100"
                    onClick={() => remove(address)}
                  >
                    <Icon icon={CancelIcon} size={16} aria-hidden="true" />
                  </ButtonBase>
                )}
              </li>
            ))}
          </ul>
        )}
        <InputBase
          ref={input}
          id={inputId}
          inputMode={roles?.length ? 'text' : 'email'}
          autoComplete="off"
          list={listId}
          placeholder={full ? undefined : placeholder}
          value={text}
          disabled={disabled}
          readOnly={readOnly || full}
          required={required && value.length === 0}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy.length ? describedBy.join(' ') : undefined}
          className={cn(
            'h-6 min-w-32 flex-1 rounded-none border-0 bg-transparent py-0 pe-0 focus-visible:ring-0 aria-invalid:ring-0 disabled:bg-transparent disabled:opacity-100',
            value.length > 0 ? 'ps-[7px]' : row ? 'ps-0' : 'ps-1.5',
          )}
          onChange={(event) => {
            const next = event.currentTarget.value;
            // Picking a role from the list fills in its exact value: make it a chip straight away.
            if (/[,;\n]/.test(next) || roles?.some((role) => !role.disabled && role.value === next)) add(next);
            else {
              setText(next);
              if (error) setError(null);
            }
          }}
          onKeyDown={onKeyDown}
          onBlur={() => {
            if (text.trim()) add(text);
          }}
        />
        {listId && (
          <datalist id={listId}>
            {roles?.map((role) => (
              <option key={`role-${role.value}`} value={role.value} label={role.label} />
            ))}
            {options?.map((option) => (
              <option key={option.value} value={option.value} label={option.label} />
            ))}
          </datalist>
        )}
        {error && row && (
          <p id={errorId} role="alert" className="basis-full text-p-xs text-danger-600">
            {error}
          </p>
        )}
      </div>
    );

    return (
      <FieldFrame
        variant={row ? 'row' : 'field'}
        label={label}
        description={description}
        required={required}
        htmlFor={inputId}
        labelId={`${id}-label`}
        descriptionId={`${id}-description`}
        className={row ? 'flex-1 p-3' : undefined}
      >
        {field}
        {error && !row && (
          <p id={errorId} role="alert" className="text-p-xs text-danger-600">
            {error}
          </p>
        )}
      </FieldFrame>
    );
  },
});
