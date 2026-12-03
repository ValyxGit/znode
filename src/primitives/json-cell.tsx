import { HugeiconsIcon } from "@hugeicons/react";
import { Copy01Icon } from "@hugeicons-pro/core-stroke-standard";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "./button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

/**
 * Fixed-height cell for JSON / metadata columns.
 *
 * The problem it solves: rendering a raw JSON object inline makes every row
 * a different height (a 3-key object and an 11-key object are wildly
 * different), which destroys the horizontal scanline a table depends on.
 *
 * The cell therefore renders exactly one line — the first `previewKeys`
 * pairs plus a `+N` overflow counter — and moves the full document into a
 * popover. Row height is now constant regardless of payload complexity, and
 * the detail is one click away with copy-to-clipboard for the raw JSON.
 *
 * Generic on purpose: it takes any object, so Payments, Receipts and any
 * future JSON column share one renderer.
 */

/** Render a value the way it should read inside a table cell / detail row. */
function formatValue(value: unknown): string {
  if (value === null) return "null";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  // Objects / arrays collapse to compact JSON — nesting stays legible on one
  // line and the copy action still yields the real document.
  return JSON.stringify(value);
}

export interface JsonCellProps {
  /** The JSON payload. `null` / `undefined` / `{}` all render as an em dash. */
  value: Record<string, unknown> | null | undefined;
  /** How many key:value pairs to show inline before collapsing to `+N`. */
  previewKeys?: number;
  /** Popover heading — name the column, e.g. "Metadata". */
  label?: string;
}

export function JsonCell({ value, previewKeys = 2, label = "Metadata" }: JsonCellProps) {
  const [open, setOpen] = useState(false);
  const entries = value ? Object.entries(value) : [];

  if (entries.length === 0) {
    return <span className="text-neutral-400">—</span>;
  }

  const preview = entries.slice(0, previewKeys);
  const overflow = entries.length - preview.length;

  const handleCopy = () => {
    void navigator.clipboard.writeText(JSON.stringify(value, null, 2));
    toast.success(`${label} copied`);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`View ${label.toLowerCase()} — ${entries.length} field${entries.length === 1 ? "" : "s"}`}
          // h-6 + overflow-hidden is what guarantees a constant row height:
          // no amount of payload can push this taller than one line.
          className="flex items-center gap-1 h-6 max-w-full overflow-hidden rounded-control px-1 -mx-1 hover:bg-neutral-100 transition-colors text-left"
        >
          {preview.map(([k, v]) => (
            <span
              key={k}
              className="inline-flex items-baseline gap-1 shrink min-w-0 rounded-chip bg-neutral-100 px-1.5 py-0.5"
            >
              <span className="text-p-sm text-neutral-500 shrink-0">{k}</span>
              <span className="text-p-sm text-neutral-900 truncate">{formatValue(v)}</span>
            </span>
          ))}
          {overflow > 0 && (
            <span className="text-p-sm font-medium text-neutral-500 shrink-0">+{overflow}</span>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent align="start" className="w-[380px] p-0">
        <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-neutral-200">
          <p className="text-p-sm font-medium text-neutral-900">
            {label}
            <span className="ml-1.5 font-normal text-neutral-500">
              {entries.length} field{entries.length === 1 ? "" : "s"}
            </span>
          </p>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Copy JSON" onClick={handleCopy}>
                <HugeiconsIcon icon={Copy01Icon} size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">Copy JSON</TooltipContent>
          </Tooltip>
        </div>
        <div className="max-h-[280px] overflow-y-auto p-3 flex flex-col gap-2">
          {entries.map(([k, v]) => (
            <div key={k} className="flex flex-col gap-0.5">
              <span className="text-p-sm text-neutral-500">{k}</span>
              <span className="text-p-sm text-neutral-900 break-all select-text">
                {formatValue(v)}
              </span>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
