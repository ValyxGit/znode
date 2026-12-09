import { HugeiconsIcon } from '@hugeicons/react';
import { Download01Icon, File01Icon } from '@hugeicons-pro/core-stroke-standard';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type FileAttachmentBaseProps = {
  name: string;
  details?: string;
  /**
   * `tile`: a raised card, sized to its content (Figma "File attachment / Record count", 58px).
   * `row`: full width, flat, for a file inside a form (Figma "File upload / Validated").
   * `chip`: one compact line (Figma "Email builder / Attachment").
   */
  appearance?: 'tile' | 'row' | 'chip';
  downloadUrl?: string;
  /** Controls at the end, e.g. replace and remove. */
  actions?: ReactNode;
  className?: string;
};

/** A file: icon, name and detail, with optional download and actions. Composed by FileUpload and EmailDraft. */
export function FileAttachmentBase({
  name,
  details,
  appearance = 'tile',
  downloadUrl,
  actions,
  className,
}: FileAttachmentBaseProps) {
  const download = downloadUrl && (
    <a
      href={downloadUrl}
      download={name}
      aria-label={`Download ${name}`}
      className="flex size-7 shrink-0 items-center justify-center rounded-chip text-neutral-700 outline-none hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:text-foreground dark:hover:bg-muted"
    >
      <HugeiconsIcon icon={Download01Icon} size={16} aria-hidden="true" />
    </a>
  );

  if (appearance === 'chip') {
    // Figma "Email builder / Attachment": the file part, then a joined 28px segment (27px + its end border) per control.
    const controls = download || actions;
    return (
      <span data-slot="file-attachment" className={cn('inline-flex h-7 max-w-full text-p-sm', className)}>
        <span
          className={cn(
            'flex min-w-0 items-center gap-1 border border-neutral-200 bg-background px-2 dark:border-border',
            controls ? 'rounded-s-control' : 'rounded-control',
          )}
        >
          <HugeiconsIcon icon={File01Icon} size={16} aria-hidden="true" className="shrink-0 text-neutral-700" />
          <span className="truncate text-neutral-700 dark:text-foreground">{name}</span>
          {details && <span className="shrink-0 text-muted-foreground">{details}</span>}
        </span>
        {controls && (
          <span className="flex shrink-0 rounded-e-control border-y border-e border-neutral-200 bg-background dark:border-border [&>*]:h-full [&>*]:w-[27px] [&>*]:rounded-none [&>*:last-child]:rounded-e-control">
            {actions}
            {download}
          </span>
        )}
      </span>
    );
  }

  return (
    <div
      data-slot="file-attachment"
      className={cn(
        'flex min-w-0 items-center gap-3 border border-border bg-background p-2',
        appearance === 'tile' ? 'inline-flex rounded-card shadow-card' : 'w-full rounded-control',
        className,
      )}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-control border border-neutral-100 bg-neutral-50 text-neutral-700 dark:border-border dark:bg-muted dark:text-foreground">
        <HugeiconsIcon icon={File01Icon} size={16} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-p-sm text-foreground">{name}</span>
        {details && <span className="block text-p-xs text-muted-foreground">{details}</span>}
      </span>
      {(download || actions) && (
        <span className="ms-auto flex shrink-0 items-center gap-3">
          {actions}
          {download}
        </span>
      )}
    </div>
  );
}
