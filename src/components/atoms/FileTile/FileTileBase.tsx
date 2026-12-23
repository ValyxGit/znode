import { useRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { DownloadIcon, FileIcon, Icon } from '@/icons';
import { FileNameText, FileNameTooltip } from './FileNameTooltip';

export type FileTileBaseProps = {
  name: string;
  details?: string;
  /**
   * `tile`: a card with the details under the name, 320px wide (Figma "FileRow").
   * `chip`: one compact line, as wide as its name up to 320px (Figma "Email builder / Attachment").
   * Both shrink with a narrower parent.
   */
  appearance?: 'tile' | 'chip';
  downloadUrl?: string;
  /** Controls at the end, e.g. remove. */
  actions?: ReactNode;
  /** Makes the icon, name and detail a button, e.g. to show the file in a panel. It reads "Open <name> <detail>". */
  onOpen?: () => void;
  className?: string;
};

/**
 * A file: icon, name and detail, with optional open, download and actions. A long name is cut before its extension
 * and shown in full in a tooltip. Composed by FileAttachment, FileUpload and
 * EmailDraft.
 */
export function FileTileBase({
  name,
  details,
  appearance = 'tile',
  downloadUrl,
  actions,
  onOpen,
  className,
}: FileTileBaseProps) {
  const stemRef = useRef<HTMLSpanElement>(null);
  const open = onOpen ? { onClick: onOpen, 'aria-haspopup': 'dialog' as const } : null;
  const openClass =
    'cursor-pointer text-start outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 [&:hover_[data-file-name]]:underline';

  const download = downloadUrl && (
    <a
      href={downloadUrl}
      download={name}
      aria-label={`Download ${name}`}
      className="flex size-7 shrink-0 items-center justify-center rounded-chip text-neutral-700 outline-none hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:text-foreground dark:hover:bg-muted"
    >
      <Icon icon={DownloadIcon} size={16} aria-hidden="true" />
    </a>
  );

  if (appearance === 'chip') {
    // Figma "Email builder / Attachment": the file part, then a joined 28px segment (27px + its end border) per control.
    const controls = download || actions;
    return (
      <FileNameTooltip name={name} stemRef={stemRef}>
        <span data-slot="file-tile" className={cn('inline-flex h-7 max-w-[min(100%,320px)] text-p-sm', className)}>
          <FilePart
            open={open}
            className={cn(
              'flex min-w-0 items-center gap-1 border border-neutral-200 bg-background px-2 dark:border-border',
              controls ? 'rounded-s-control' : 'rounded-control',
              open && openClass,
            )}
          >
            <Icon icon={FileIcon} size={16} aria-hidden="true" className="shrink-0 text-neutral-700" />
            <FileNameText
              name={name}
              stemRef={stemRef}
              className="relative min-w-0 text-neutral-700 dark:text-foreground"
            />
            {details && <span className="shrink-0 text-muted-foreground">{details}</span>}
          </FilePart>
          {controls && (
            <span className="flex shrink-0 rounded-e-control border-y border-e border-neutral-200 bg-background dark:border-border [&>*]:h-full [&>*]:w-[27px] [&>*]:rounded-none [&>*:last-child]:rounded-e-control">
              {actions}
              {download}
            </span>
          )}
        </span>
      </FileNameTooltip>
    );
  }

  return (
    <FileNameTooltip name={name} stemRef={stemRef}>
      <div
        data-slot="file-tile"
        className={cn(
          'flex w-[320px] max-w-full min-w-0 items-center gap-3 rounded-card border border-border bg-background p-2 shadow-card',
          className,
        )}
      >
        <FilePart
          open={open}
          className={cn('flex min-w-0 flex-1 items-center gap-3', open && `${openClass} rounded-chip`)}
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-control border border-neutral-100 bg-neutral-50 text-neutral-700 dark:border-border dark:bg-muted dark:text-foreground">
            <Icon icon={FileIcon} size={16} aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <FileNameText name={name} stemRef={stemRef} className="relative block text-p-sm text-foreground" />
            {details && <span className="block truncate text-p-xs text-muted-foreground">{details}</span>}
          </span>
        </FilePart>
        {(download || actions) && (
          <span className="ms-auto flex shrink-0 items-center gap-3">
            {actions}
            {download}
          </span>
        )}
      </div>
    </FileNameTooltip>
  );
}

type OpenProps = { onClick: () => void; 'aria-haspopup': 'dialog' };

/** The icon, name and detail: a button when the file can be opened, otherwise plain text. */
function FilePart({ open, className, children }: { open: OpenProps | null; className?: string; children: ReactNode }) {
  return open ? (
    <button type="button" {...open} className={className}>
      {/* Part of the name, so it still contains the visible text: "Open project-data.csv 1 record". */}
      <span className="sr-only">Open </span>
      {children}
    </button>
  ) : (
    <span className={className}>{children}</span>
  );
}
