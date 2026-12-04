import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { FilterIcon } from '@hugeicons-pro/core-stroke-standard';
import { Button } from '@/primitives/button';
import { Checkbox } from '@/primitives/checkbox';
import { Input } from '@/primitives/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/primitives/popover';

const optionClass = 'flex min-h-8 cursor-pointer items-center gap-2 rounded-control px-2 text-p-sm hover:bg-muted';

export type StatusFilterPopoverProps = {
  options: string[];
  selected: string[];
  onApply: (selected: string[]) => void;
  label?: string;
  searchPlaceholder?: string;
};

/** Grid/table status filter popover (not a chat-session slot). */
export function StatusFilterPopover({
  options,
  selected,
  onApply,
  label = 'Filter status',
  searchPlaceholder = 'Search',
}: StatusFilterPopoverProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [checked, setChecked] = useState(selected);
  const allSelected = checked.length === options.length;
  const active = selected.length !== options.length;
  const query = search.trim().toLowerCase();
  const visible = options.filter((status) => status.toLowerCase().includes(query));

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setSearch('');
          setChecked(selected);
        }
        setOpen(next);
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className={active ? 'size-6 text-brand-600' : 'size-6 text-muted-foreground'}
          aria-label={label}
        >
          <HugeiconsIcon icon={FilterIcon} size={16} strokeWidth={1.5} aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent aria-label={label} align="end" className="w-64 space-y-2 p-2">
        <form
          className="space-y-2"
          onSubmit={(event) => {
            event.preventDefault();
            onApply(checked);
            setOpen(false);
          }}
        >
          <Input
            type="search"
            aria-label="Search options"
            placeholder={searchPlaceholder}
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
          />
          <fieldset aria-label={label} className="space-y-1">
            {!query && (
              // eslint-disable-next-line jsx-a11y/label-has-associated-control
              <label className={optionClass}>
                <Checkbox
                  checked={allSelected}
                  ref={(input) => {
                    if (input) input.indeterminate = checked.length > 0 && !allSelected;
                  }}
                  onChange={(event) => setChecked(event.currentTarget.checked ? options : [])}
                />
                All
              </label>
            )}
            {visible.map((status) => (
              <label key={status} className={optionClass}>
                <Checkbox
                  checked={checked.includes(status)}
                  onChange={(event) => {
                    const isOn = event.currentTarget.checked;
                    setChecked((prev) => (isOn ? [...prev, status] : prev.filter((item) => item !== status)));
                  }}
                />
                {status}
              </label>
            ))}
            {!visible.length && <p className="px-2 py-1 text-p-xs text-muted-foreground">No matches.</p>}
          </fieldset>
          <Button type="submit" size="sm" className="w-full">
            Apply
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}

StatusFilterPopover.displayName = 'StatusFilterPopover';
