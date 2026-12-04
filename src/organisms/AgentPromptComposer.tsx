import { useId, type FormEventHandler, type ReactNode, type RefObject } from 'react';
import { ArrowUp02Icon, Mic01Icon } from '@hugeicons-pro/core-stroke-standard';
import { StopIcon } from '@hugeicons-pro/core-solid-standard';
import { HugeiconsIcon } from '@hugeicons/react';
import { Button } from '@/primitives/button';
import { Textarea } from '@/primitives/textarea';
import { cn } from '@/primitives/utils';

export function AgentPromptComposer({
  value,
  onChange,
  onSubmit,
  placeholder,
  inputLabel,
  micLabel,
  sendLabel,
  inputRef,
  onDictationChange,
  leadingActions,
  beforeText,
  onStop,
  onMicClick,
  disabled = false,
  compact = false,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
  placeholder: string;
  inputLabel: string;
  micLabel: string;
  sendLabel: string;
  inputRef?: RefObject<HTMLTextAreaElement>;
  onDictationChange?: (busy: boolean) => void;
  leadingActions?: ReactNode;
  beforeText?: ReactNode;
  onStop?: () => void;
  /** Host wires dictation; library only exposes the mic affordance. */
  onMicClick?: () => void;
  disabled?: boolean;
  compact?: boolean;
  className?: string;
}) {
  const inputId = useId();
  const canSend = !onStop && !disabled && Boolean(value.trim());

  return (
    <form
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        if (canSend) onSubmit(event);
      }}
    >
      <div className="flex items-end gap-2 rounded-xl border border-border bg-card p-2 shadow-card focus-within:border-neutral-300">
        {leadingActions}
        <div className="min-w-0 flex-1 space-y-2">
          {beforeText}
          <Textarea
            id={inputId}
            ref={inputRef}
            value={value}
            disabled={disabled || Boolean(onStop)}
            placeholder={placeholder}
            aria-label={inputLabel}
            rows={compact ? 1 : 2}
            className={cn(
              'max-h-48 min-h-12 resize-none border-0 bg-transparent px-3 text-p-sm shadow-none focus-visible:ring-0',
              compact ? 'min-h-12 py-2' : 'min-h-24 py-3',
            )}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
              event.preventDefault();
              if (canSend) event.currentTarget.form?.requestSubmit();
            }}
          />
        </div>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="shrink-0 rounded-full"
          aria-label={micLabel}
          disabled={disabled || Boolean(onStop)}
          onClick={() => {
            onMicClick?.();
            onDictationChange?.(true);
          }}
        >
          <HugeiconsIcon icon={Mic01Icon} size={16} strokeWidth={1.5} aria-hidden="true" />
        </Button>
        {onStop ? (
          <Button
            type="button"
            size="icon"
            variant="primary"
            className="shrink-0 rounded-full"
            aria-label="Stop response"
            onClick={onStop}
          >
            <HugeiconsIcon icon={StopIcon} size={16} aria-hidden="true" />
          </Button>
        ) : (
          <Button
            type="submit"
            size="icon"
            variant={canSend ? 'primary' : 'ghost'}
            className="shrink-0 rounded-full disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100"
            aria-label={sendLabel}
            disabled={!canSend}
          >
            <HugeiconsIcon icon={ArrowUp02Icon} size={16} strokeWidth={1.5} aria-hidden="true" />
          </Button>
        )}
      </div>
    </form>
  );
}

AgentPromptComposer.displayName = 'AgentPromptComposer';
