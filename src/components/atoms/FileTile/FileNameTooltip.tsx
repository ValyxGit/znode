import { useState, type ReactElement, type RefObject } from 'react';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';

/** "Customer ledger Q2.xlsx" → ["Customer ledger Q2", ".xlsx"]. A name without a short extension stays whole. */
export function splitFileName(name: string): [stem: string, extension: string] {
  const match = /^(.+)(\.[A-Za-z0-9]{1,8})$/.exec(name);
  return match ? [match[1]!, match[2]!] : [name, ''];
}

type FileNameTextProps = {
  name: string;
  /** The part that is cut, measured to know whether the name is shown in full. */
  stemRef: RefObject<HTMLSpanElement>;
  className?: string;
};

/** The name on one line, cut before its extension: "Customer ledg… .xlsx". Screen readers get the whole name. */
export function FileNameText({ name, stemRef, className }: FileNameTextProps) {
  const [stem, extension] = splitFileName(name);
  return (
    <span data-file-name className={className}>
      <span className="sr-only">{name}</span>
      <span aria-hidden="true" className="flex min-w-0">
        <span ref={stemRef} data-file-stem="" className="truncate">
          {stem}
        </span>
        {extension && <span className="shrink-0">{extension}</span>}
      </span>
    </span>
  );
}

type FileNameTooltipProps = {
  name: string;
  stemRef: RefObject<HTMLSpanElement>;
  /** The whole tile, so focusing one of its controls shows the name too. */
  children: ReactElement;
};

/** Shows the full name on hover or keyboard focus, only while the name is cut. */
export function FileNameTooltip({ name, stemRef, children }: FileNameTooltipProps) {
  const [open, setOpen] = useState(false);

  function change(next: boolean) {
    const stem = stemRef.current;
    setOpen(next && Boolean(stem && stem.scrollWidth > stem.clientWidth));
  }

  return (
    <TooltipPrimitive.Provider delayDuration={200}>
      <TooltipPrimitive.Root open={open} onOpenChange={change}>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            data-slot="file-name-tooltip"
            side="top"
            sideOffset={4}
            collisionPadding={8}
            className="z-50 max-w-[320px] rounded-control border border-transparent bg-neutral-1000 px-2 py-1 text-p-xs text-white shadow-popover wrap-anywhere dark:border-border"
          >
            {name}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
