import { HugeiconsIcon } from '@hugeicons/react';
import { Search01Icon } from '@hugeicons-pro/core-stroke-standard';
import { Input } from '@/chat-session/atoms/Input';
import { NestChatBlockDiagnostics, useChatBlockDiagnostics } from '@/chat-session/protocol/ChatBlockDiagnosticsContext';
import { validateChatProps } from '@/chat-session/protocol/validateChatProps';
import { cn } from '@/lib/utils';
import { MultiSelectList } from '../MultiSelectList';
import {
  ScopedSearchCheckboxListLlmPropsSchema,
  type ScopedSearchCheckboxListProps,
} from './ScopedSearchCheckboxList.schema';

/** Search field + scrollable checkbox list (dashboard customer scope pattern). */
function ScopedSearchCheckboxList(props: ScopedSearchCheckboxListProps) {
  const diagnostics = useChatBlockDiagnostics();
  validateChatProps(
    ScopedSearchCheckboxListLlmPropsSchema,
    props,
    'ScopedSearchCheckboxList',
    ScopedSearchCheckboxListLlmPropsSchema,
    diagnostics,
  );
  const {
    searchValue,
    onSearchChange,
    searchPlaceholder = 'Search…',
    searchLabel = 'Search',
    options,
    selectedIds,
    onSelectedChange,
    allRow,
    emptyMessage,
    className,
  } = props;
  return (
    <div className={cn('space-y-2', className)}>
      <div className="relative">
        <HugeiconsIcon
          icon={Search01Icon}
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          aria-label={searchLabel}
          className="h-9 ps-9"
          value={searchValue}
          placeholder={searchPlaceholder}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>
      {allRow}
      <div className="max-h-40 overflow-y-auto">
        {options.length ? (
          <NestChatBlockDiagnostics name="ScopedSearchCheckboxList">
            <MultiSelectList
              aria-label={searchLabel}
              options={options}
              selectedIds={selectedIds}
              onSelectedChange={onSelectedChange}
            />
          </NestChatBlockDiagnostics>
        ) : (
          emptyMessage && <p className="px-2 text-p-sm text-muted-foreground">{emptyMessage}</p>
        )}
      </div>
    </div>
  );
}

ScopedSearchCheckboxList.displayName = 'ScopedSearchCheckboxList';

export { ScopedSearchCheckboxList };
