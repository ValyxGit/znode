import { useId, useState, type DragEvent, type ReactNode, type Ref } from 'react';
import { cn } from '@/lib/utils';
import { Icon, UploadIcon } from '@/icons';

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${Number((bytes / (1024 * 1024)).toFixed(1))} MB`;
}

/** Same rules as the `accept` attribute, which the browser does not apply to dropped files. */
export function acceptsFile(file: { name: string; type: string }, accept: string | undefined): boolean {
  if (!accept?.trim()) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept
    .split(',')
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean)
    .some((token) =>
      token.startsWith('.')
        ? name.endsWith(token)
        : token.endsWith('/*')
          ? type.startsWith(token.slice(0, -1))
          : type === token,
    );
}

/** "CSV, XLS or XLSX · Up to 10 MB" from `accept=".csv,.xls,.xlsx"` and `maxSize`; "… each" for several files. */
export function acceptHint(accept: string | undefined, maxSize: number | undefined, multiple = false): string {
  const names = (accept ?? '')
    .split(',')
    .map((token) => token.trim())
    .filter(Boolean)
    .map((token) => (token.startsWith('.') ? token.slice(1).toUpperCase() : token));
  const types = names.length > 1 ? `${names.slice(0, -1).join(', ')} or ${names.at(-1)}` : names.join('');
  const size = maxSize ? `Up to ${formatBytes(maxSize)}${multiple ? ' each' : ''}` : '';
  return [types, size].filter(Boolean).join(' · ');
}

/** Split files into the ones `accept` and `maxSize` allow and a message for the rest. */
export function checkFiles(
  files: readonly File[],
  { accept, maxSize }: { accept?: string; maxSize?: number },
): { ok: File[]; problem: string | null } {
  const problems: string[] = [];
  const ok = files.filter((file) => {
    if (!acceptsFile(file, accept)) problems.push(`${file.name} is not an accepted file type.`);
    else if (maxSize && file.size > maxSize)
      problems.push(`${file.name} is too large. Choose a file up to ${formatBytes(maxSize)}.`);
    else return true;
    return false;
  });
  return { ok, problem: problems.length ? problems.join(' ') : null };
}

export type FileDropTargetBaseProps = {
  /** The main line, e.g. "Drop CSV here". */
  label: ReactNode;
  /** The muted line under it, e.g. "CSV · Up to 1 MB". */
  description?: ReactNode;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  /** Files are being read: faded, and takes no more until they are done. */
  busy?: boolean;
  required?: boolean;
  invalid?: boolean;
  /** Files dropped or picked, before any `accept` or size check. */
  onFiles: (files: File[]) => void;
  /** Id of the file input, the control that takes focus. */
  id?: string;
  inputRef?: Ref<HTMLInputElement>;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  className?: string;
};

/**
 * The Figma "File upload / Empty" drop area: a 58px dashed box with the upload icon, a 14/20 line and a
 * 12/20 muted line. A transparent file input covers it, so a click, or Enter and Space when focused, opens
 * the file picker; drops are handled on the box (with a highlight while dragging) so every browser behaves
 * the same and the picker's `accept` rules can be applied to dropped files too.
 */
export function FileDropTargetBase({
  label,
  description,
  accept,
  multiple,
  disabled: off,
  busy,
  required,
  invalid,
  onFiles,
  id,
  inputRef,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': labelledBy,
  'aria-describedby': describedBy,
}: FileDropTargetBaseProps) {
  const disabled = off || busy;
  const [dragging, setDragging] = useState(false);
  const uid = useId();
  // Named by its own text unless the caller names it (e.g. FileUpload's question); the text then describes it.
  const named = Boolean(ariaLabel || labelledBy);
  const describedByIds = [named ? `${uid}-label` : '', description ? `${uid}-description` : '', describedBy ?? '']
    .filter(Boolean)
    .join(' ');

  function over(event: DragEvent<HTMLDivElement>) {
    if (disabled || !event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    setDragging(true);
  }

  return (
    <div
      data-slot="file-drop-target"
      role="group"
      aria-disabled={busy || undefined}
      aria-busy={busy || undefined}
      data-dragging={dragging || undefined}
      className={cn(
        'relative flex min-h-[58px] w-full min-w-0 items-center gap-2 rounded-control border border-dashed border-border bg-background px-3 py-2 text-start text-p-sm font-normal text-neutral-700 transition-colors dark:text-foreground',
        'hover:bg-neutral-50 has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-brand-500/40 dark:hover:bg-muted',
        'data-dragging:border-brand-500 data-dragging:bg-brand-50 dark:data-dragging:bg-brand-700/20',
        // No fade when disabled: the text names the input, so it must keep its contrast. Busy is brief, and fades.
        busy && 'opacity-50',
        off && 'cursor-not-allowed bg-neutral-50 hover:bg-neutral-50 dark:hover:bg-muted',
        className,
      )}
      onDragEnter={over}
      onDragOver={over}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(event) => {
        if (disabled) return;
        event.preventDefault();
        setDragging(false);
        const files = [...event.dataTransfer.files];
        if (files.length) onFiles(multiple ? files : files.slice(0, 1));
      }}
    >
      <Icon icon={UploadIcon} size={16} className="shrink-0" aria-hidden="true" />
      <span className="min-w-0">
        <span id={`${uid}-label`} className="block truncate">
          {label}
        </span>
        {description && (
          <span id={`${uid}-description`} className="block truncate text-p-xs text-muted-foreground">
            {description}
          </span>
        )}
      </span>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        required={required}
        aria-invalid={invalid || undefined}
        aria-label={ariaLabel}
        aria-labelledby={named ? labelledBy : `${uid}-label`}
        aria-describedby={describedByIds || undefined}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        onChange={(event) => {
          const files = [...(event.currentTarget.files ?? [])];
          event.currentTarget.value = '';
          if (files.length) onFiles(files);
        }}
      />
    </div>
  );
}
