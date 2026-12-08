import { cn } from '@/lib/utils';
import { Checkbox } from '@/chat-session/atoms/Checkbox';
import { useChatBlockDiagnostics } from '@/chat-session/protocol/ChatBlockDiagnosticsContext';
import { validateChatProps } from '@/chat-session/protocol/validateChatProps';
import { MultiSelectListLlmPropsSchema, type MultiSelectListProps } from './MultiSelectList.schema';

export type { MultiSelectOption } from './MultiSelectList.schema';

function MultiSelectList(props: MultiSelectListProps) {
  const diagnostics = useChatBlockDiagnostics();
  validateChatProps(
    MultiSelectListLlmPropsSchema,
    props,
    'MultiSelectList',
    MultiSelectListLlmPropsSchema,
    diagnostics,
  );
  const { options, selectedIds, onSelectedChange, className, optionClassName, 'aria-label': ariaLabel } = props;
  return (
    <fieldset aria-label={ariaLabel} className={cn('space-y-1', className)}>
      {options.map((option) => {
        const checked = selectedIds.includes(option.id);
        return (
          <label
            key={option.id}
            className={cn(
              'flex min-h-8 cursor-pointer items-center gap-2 rounded-control px-2 text-p-sm hover:bg-muted',
              option.disabled && 'cursor-not-allowed opacity-50',
              optionClassName,
            )}
          >
            <Checkbox
              checked={checked}
              disabled={option.disabled}
              onChange={(event) => {
                const next = event.currentTarget.checked;
                onSelectedChange(next ? [...selectedIds, option.id] : selectedIds.filter((id) => id !== option.id));
              }}
            />
            {option.label}
          </label>
        );
      })}
    </fieldset>
  );
}

MultiSelectList.displayName = 'MultiSelectList';

export { MultiSelectList };
