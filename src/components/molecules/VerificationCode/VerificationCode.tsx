import { useId, useRef, useState } from 'react';
import { InputBase } from '@/components/atoms/Input';
import { FieldFrame, defineComponent, type ValueIssue } from '@/contract';
import {
  VerificationCodePropsSchema,
  VerificationCodeValueSchema,
  verificationCodeMeta,
} from './VerificationCode.schema';

/** A verification code field, with the portal's reference beside it. Enter commits; it never submits. */
export const VerificationCode = defineComponent({
  name: 'VerificationCode',
  tier: 'molecule',
  category: 'field',
  propsSchema: VerificationCodePropsSchema,
  valueSchema: VerificationCodeValueSchema,
  meta: verificationCodeMeta,
  validateValue: (value, { length, numeric }): ValueIssue[] => {
    if (!value) return [];
    if (numeric && !/^\d+$/.test(value)) return [{ path: '/', message: 'Use digits only.' }];
    if (length && value.length !== length) return [{ path: '/', message: `Enter all ${length} characters.` }];
    return [];
  },
  render: function VerificationCodeView({ props, ctx }) {
    const {
      label,
      description,
      required,
      disabled,
      readOnly,
      challenge,
      placeholder = 'Enter code',
      length,
      numeric,
    } = props;
    const id = useId();
    const [value, setValue] = useState(props.value ?? '');
    const committed = useRef(value);

    function commit() {
      if (committed.current === value) return;
      committed.current = value;
      ctx.emit(value, 'commit');
    }

    const describedBy =
      [challenge && `${id}-challenge`, description && `${id}-description`].filter(Boolean).join(' ') || undefined;

    return (
      // Figma "Verification form / Code": a 14px medium label 8px above a 32px row.
      <FieldFrame
        variant="question"
        className="gap-2"
        label={label}
        description={description}
        required={required}
        labelId={`${id}-label`}
        descriptionId={`${id}-description`}
      >
        <div className="flex min-w-0 items-center gap-2">
          {challenge && (
            <span
              id={`${id}-challenge`}
              className="flex h-8 min-w-[75px] shrink-0 items-center rounded-chip border border-neutral-200 bg-neutral-100 px-2.5 text-p-sm font-medium text-foreground dark:border-border dark:bg-muted"
            >
              <span className="sr-only">Reference </span>
              {challenge}
            </span>
          )}
          <InputBase
            className="h-8"
            value={value}
            placeholder={placeholder}
            autoComplete="one-time-code"
            inputMode={numeric ? 'numeric' : undefined}
            spellCheck={false}
            maxLength={length}
            required={required}
            disabled={disabled}
            readOnly={readOnly}
            aria-labelledby={label ? `${id}-label` : undefined}
            aria-label={label ? undefined : 'Verification code'}
            aria-describedby={describedBy}
            onChange={(event) => {
              const next = event.currentTarget.value.trim();
              setValue(next);
              ctx.emit(next, 'input');
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') commit();
            }}
            onBlur={commit}
          />
        </div>
      </FieldFrame>
    );
  },
});
