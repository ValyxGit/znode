import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, Cancel01Icon, Tick01Icon } from "@hugeicons-pro/core-stroke-standard";
import * as React from "react";
import type { ReactNode } from "react";

import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "./command";
import { cn } from "./utils";

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface ComboboxProps {
  options: ComboboxOption[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  className?: string;
}

export function Combobox({
  options,
  value,
  onChange,
  placeholder = "Search and select…",
  searchPlaceholder = "Search…",
  emptyText = "No results found.",
  className,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false);

  const toggle = (optionValue: string) => {
    if (value.includes(optionValue)) {
      onChange(value.filter((v) => v !== optionValue));
    } else {
      onChange([...value, optionValue]);
    }
  };

  const remove = (optionValue: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(value.filter((v) => v !== optionValue));
  };

  const selectedLabels = value.map((v) => options.find((o) => o.value === v)?.label ?? v);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          className={cn(
            "min-h-[32px] w-full px-[8px] py-[6px] border border-neutral-200 rounded-control flex items-center gap-[6px] flex-wrap cursor-pointer transition-colors bg-white text-left",
            open ? "border-brand-500 ring-1 ring-brand-500" : "hover:border-brand-500",
            className,
          )}
        >
          {selectedLabels.length === 0 ? (
            <span className="font-['Rethink_Sans',sans-serif] text-p-sm font-normal text-neutral-400 flex-1">
              {placeholder}
            </span>
          ) : (
            <div className="flex flex-wrap gap-[4px] flex-1">
              {selectedLabels.map((label, i) => (
                <span
                  key={value[i]}
                  className="inline-flex items-center gap-[4px] bg-neutral-100 border border-neutral-200 rounded-chip px-[6px] py-[2px]"
                >
                  <span className="font-['Rethink_Sans',sans-serif] text-p-sm text-neutral-700">
                    {label}
                  </span>
                  <span
                    role="button"
                    tabIndex={0}
                    className="text-neutral-500 hover:text-neutral-700 leading-none cursor-pointer"
                    onClick={(e) => remove(value[i], e)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ")
                        remove(value[i], e as unknown as React.MouseEvent);
                    }}
                  >
                    <HugeiconsIcon icon={Cancel01Icon} size={12} />
                  </span>
                </span>
              ))}
            </div>
          )}
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            size={16}
            color="#374151"
            className={cn("ml-auto shrink-0 transition-transform", open && "rotate-180")}
          />
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="p-0 border border-neutral-200 shadow-card rounded-card"
        align="start"
        style={{ width: "var(--radix-popover-trigger-width)" }}
      >
        <Command>
          <CommandInput
            placeholder={searchPlaceholder}
            className="font-['Rethink_Sans',sans-serif] text-p-sm font-normal h-[32px]"
          />
          <CommandList>
            <CommandEmpty className="py-[12px] text-center font-['Rethink_Sans',sans-serif] text-p-sm text-neutral-500">
              {emptyText}
            </CommandEmpty>
            <CommandGroup>
              {options.map((option) => {
                const selected = value.includes(option.value);
                return (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    onSelect={() => toggle(option.value)}
                    className="flex items-center gap-[8px] px-[8px] py-[8px] cursor-pointer rounded-control font-['Rethink_Sans',sans-serif] text-p-sm text-neutral-700 data-[selected=true]:bg-neutral-50"
                  >
                    <div
                      className={cn(
                        "flex items-center justify-center w-[16px] h-[16px] rounded-chip border shrink-0 transition-colors",
                        selected ? "bg-brand-500 border-brand-500" : "border-neutral-300 bg-white",
                      )}
                    >
                      {selected && (
                        <HugeiconsIcon icon={Tick01Icon} size={12} color="white" strokeWidth={3} />
                      )}
                    </div>
                    {option.label}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

// ── Single-select combobox ────────────────────────────────────────────────────
// Trigger shows the selected label (or placeholder). Dropdown has a search
// input and an optional pinned footer slot (e.g. "Create …" action).

interface SelectComboboxProps {
  id?: string;
  options: ComboboxOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  /** Rendered below a divider, pinned to the bottom of the dropdown */
  footer?: ReactNode;
  /** Override what shows for each dropdown item (e.g. two-column layouts). Falls back to `option.label`. */
  renderItem?: (option: ComboboxOption, selected: boolean) => ReactNode;
  /** Override what shows in the trigger when an option is selected. Falls back to `option.label`. */
  renderSelected?: (option: ComboboxOption) => ReactNode;
  /** Extra search-haystack tokens for filtering, keyed by option.value. */
  searchKeywords?: Record<string, string[]>;
  className?: string;
  /**
   * Extra classes for the PopoverContent (dropdown panel). Use to push the
   * popover above other portalled layers — e.g. `z-[502]` when the combobox
   * is rendered inside an AlertDialog/Dialog (which sit at z-[501]).
   */
  contentClassName?: string;
  /**
   * Which side of the trigger the popover opens on. Defaults to "bottom".
   * Use "top" when the trigger lives near the bottom of a constrained
   * container (e.g. an AlertDialog body) where Radix's auto-flip can't see
   * the viewport boundary because the popover portals to body.
   */
  side?: "top" | "right" | "bottom" | "left";
  /**
   * Open the dropdown immediately on mount and focus the search input —
   * for forms where this combobox is the entry point (e.g. Create Invoice's
   * Customer picker).
   */
  autoFocus?: boolean;
  /** When true, the trigger is non-interactive and visually dimmed. */
  disabled?: boolean;
  /** Accessible name for the combobox trigger when surrounding copy is not programmatically linked. */
  ariaLabel?: string;
}

export function SelectCombobox({
  id,
  options,
  value,
  onChange,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  emptyText = "No results found.",
  footer,
  renderItem,
  renderSelected,
  searchKeywords,
  className,
  contentClassName,
  side,
  autoFocus = false,
  disabled = false,
  ariaLabel,
}: SelectComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const selected = options.find((o) => o.value === value);

  // When `autoFocus` is set, open the popover after a short delay. We need to
  // wait for two things:
  //   1. The click event that navigated here (so the popover doesn't see it
  //      as an outside-click and immediately close).
  //   2. Any parent slide-in animation (e.g. SidePanel's 200ms slideInRight)
  //      to settle — opening mid-animation anchors the popover to a moving
  //      trigger and pulls focus away from any input the parent autofocused,
  //      causing a visible cursor jump.
  // 250ms is just past the SidePanel animation and imperceptible in
  // non-animated contexts.
  React.useEffect(() => {
    if (!autoFocus) return;
    const id = window.setTimeout(() => setOpen(true), 250);
    return () => window.clearTimeout(id);
  }, [autoFocus]);

  return (
    <Popover open={disabled ? false : open} onOpenChange={disabled ? undefined : setOpen}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          role="combobox"
          aria-label={ariaLabel}
          aria-expanded={open}
          disabled={disabled}
          className={cn(
            "w-full h-8 px-3 border rounded-control text-p-sm font-normal bg-background flex items-center justify-between transition-colors",
            disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
            !disabled && open
              ? "border-brand-500 ring-2 ring-brand-500/30"
              : !disabled
                ? "border-border hover:border-neutral-400"
                : "border-border",
            className,
          )}
        >
          <span
            className={
              selected
                ? "text-neutral-900 font-normal truncate"
                : "text-neutral-400 font-normal truncate"
            }
          >
            {selected ? (renderSelected ? renderSelected(selected) : selected.label) : placeholder}
          </span>
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            size={16}
            className={cn("text-neutral-500 transition-transform", open && "rotate-180")}
          />
        </button>
      </PopoverTrigger>
      <PopoverContent
        className={cn("p-0 border border-border rounded-card shadow-popover", contentClassName)}
        align="start"
        side={side}
        style={{ width: "var(--radix-popover-trigger-width)" }}
      >
        <Command>
          <CommandInput placeholder={searchPlaceholder} className="text-p-sm h-8" />
          <CommandList>
            <CommandEmpty className="py-3 text-center text-p-sm text-neutral-500">
              {emptyText}
            </CommandEmpty>
            <CommandGroup>
              {options.map((option) => {
                const isSelected = option.value === value;
                // Build the cmdk haystack: label plus any extra keywords (e.g. buyer IDs).
                const haystack = [option.label, ...(searchKeywords?.[option.value] ?? [])].join(
                  " ",
                );
                return (
                  <CommandItem
                    key={option.value}
                    value={haystack}
                    disabled={option.disabled}
                    onSelect={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                    className={cn(
                      "text-p-sm cursor-pointer",
                      isSelected ? "text-brand-500 bg-brand-50" : "text-neutral-700",
                    )}
                  >
                    {renderItem ? renderItem(option, isSelected) : option.label}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
          {footer && (
            <>
              <div className="border-t border-border" />
              {footer}
            </>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  );
}
