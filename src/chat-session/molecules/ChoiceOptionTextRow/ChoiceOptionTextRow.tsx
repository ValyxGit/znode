import { useState } from 'react';
import { Button } from '@/primitives/button';
import { Input } from '@/primitives/input';
import { Kbd } from '@/primitives/kbd';

export type ChoiceOptionTextRowProps = {
  shortcut?: number | string;
  label: string;
  placeholder?: string;
  maxLength?: number;
  showDivider?: boolean;
  value?: string;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  showSubmitButton?: boolean;
};

/** Numbered “Other” row — Kbd + inline input; optional controlled value + Enter-to-submit. */
function ChoiceOptionTextRow({
  shortcut,
  label,
  placeholder = 'Other',
  maxLength = 1600,
  showDivider = true,
  value: valueProp,
  onChange,
  onSubmit,
  showSubmitButton = true,
}: ChoiceOptionTextRowProps) {
  const [internal, setInternal] = useState('');
  const controlled = valueProp !== undefined;
  const answer = controlled ? valueProp : internal;
  const setAnswer = controlled ? onChange! : setInternal;

  function submit() {
    const value = answer.trim();
    if (!value || !onSubmit) return;
    if (!controlled) setInternal('');
    onSubmit(value);
  }

  return (
    <>
      {showDivider && <hr className="border-border" />}
      <div className="group flex min-w-0 items-center gap-3 rounded-control px-3 py-1 focus-within:bg-neutral-50 dark:focus-within:bg-muted">
        {shortcut !== undefined && <Kbd aria-hidden="true">{shortcut}</Kbd>}
        <Input
          value={answer}
          aria-label={label}
          aria-keyshortcuts={shortcut !== undefined ? String(shortcut) : undefined}
          placeholder={placeholder}
          maxLength={maxLength}
          className="min-w-0 flex-1 border-transparent bg-transparent px-0 shadow-none placeholder:text-muted-foreground focus-visible:border-transparent focus-visible:ring-0"
          onChange={(event) => setAnswer(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (!onSubmit || event.key !== 'Enter' || event.nativeEvent.isComposing) return;
            event.preventDefault();
            submit();
          }}
        />
        {showSubmitButton && onSubmit && (
          <Button
            type="button"
            size="sm"
            variant="primary"
            className="hidden group-focus-within:inline-flex"
            disabled={!answer.trim()}
            onClick={submit}
          >
            Submit
          </Button>
        )}
      </div>
    </>
  );
}

ChoiceOptionTextRow.displayName = 'ChoiceOptionTextRow';

export { ChoiceOptionTextRow };
