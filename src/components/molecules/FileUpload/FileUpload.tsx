import { File01Icon } from '@hugeicons-pro/core-stroke-standard';
import { useId, useState } from 'react';
import { ButtonBase } from '@/components/atoms/Button';
import { CardIconBase } from '@/components/atoms/CardIcon';
import { FileDropTargetBase } from '@/components/atoms/FileDropTarget';
import { InputBase } from '@/components/atoms/Input';
import { FieldFrame, defineComponent } from '@/contract';
import { cn } from '@/lib/utils';
import { FileUploadPropsSchema, FileUploadValueSchema, fileUploadMeta, type FileUploadItem } from './FileUpload.schema';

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

export const FileUpload = defineComponent({
  name: 'FileUpload',
  tier: 'molecule',
  category: 'field',
  propsSchema: FileUploadPropsSchema,
  valueSchema: FileUploadValueSchema,
  meta: fileUploadMeta,
  render: function FileUploadView({ props, ctx }) {
    const { label, description, required, disabled, readOnly, accept, allowMultiple, maxSize } = props;
    const id = useId();
    const [files, setFiles] = useState<FileUploadItem[]>(props.value ?? []);
    const [rejected, setRejected] = useState<string | null>(null);
    const hasFile = files.length > 0;
    const showDrop = !readOnly;
    const dropLabel = props.dropLabel ?? (hasFile && !allowMultiple ? 'Replace file' : 'Drop a file here or browse');
    const hint = [
      accept
        ?.split(',')
        .map((t) => t.trim())
        .join(', '),
      maxSize && `up to ${formatBytes(maxSize)}`,
    ]
      .filter(Boolean)
      .join(' · ');

    function update(next: FileUploadItem[]) {
      setFiles(next);
      ctx.emit(next, 'commit');
    }

    function pick(list: FileList) {
      const picked = [...list];
      const problems: string[] = [];
      const ok = picked.filter((file) => {
        if (!acceptsFile(file, accept)) problems.push(`${file.name} is not an accepted file type.`);
        else if (maxSize && file.size > maxSize) problems.push(`${file.name} is larger than ${formatBytes(maxSize)}.`);
        else return true;
        return false;
      });
      setRejected(problems.length ? problems.join(' ') : null);
      if (!ok.length) return;
      const items = ok.map((file) => ({ name: file.name, size: file.size, type: file.type, file }));
      update(
        allowMultiple ? [...files.filter((f) => !items.some((i) => i.name === f.name)), ...items] : items.slice(0, 1),
      );
    }

    return (
      <FieldFrame
        label={label}
        description={description}
        required={required}
        htmlFor={readOnly ? undefined : `${id}-input`}
        labelId={`${id}-label`}
        descriptionId={`${id}-description`}
      >
        {hasFile && (
          <ul aria-labelledby={label ? `${id}-label` : undefined} className="space-y-1.5">
            {files.map((file) => (
              <li
                key={file.name}
                className="flex min-w-0 items-center gap-3 rounded-control border border-border bg-background p-2"
              >
                <CardIconBase icon={File01Icon} />
                <span className="min-w-0 flex-1">
                  <span className="block break-words text-p-sm text-foreground">{file.name}</span>
                  <span className="block text-p-xs text-muted-foreground">{formatBytes(file.size)}</span>
                </span>
                {!readOnly && (
                  <ButtonBase
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={disabled}
                    aria-label={`Remove ${file.name}`}
                    onClick={() => update(files.filter((f) => f !== file))}
                  >
                    Remove
                  </ButtonBase>
                )}
              </li>
            ))}
          </ul>
        )}
        {showDrop && (
          <div
            className={cn(
              'relative flex w-full items-center rounded-control border border-dashed border-border bg-background px-3 py-2 focus-within:ring-2 focus-within:ring-brand-500/40 hover:bg-muted',
              hasFile && !allowMultiple ? 'min-h-10' : 'min-h-14',
              disabled && 'pointer-events-none opacity-50',
            )}
          >
            <FileDropTargetBase description={hasFile ? undefined : hint || undefined}>{dropLabel}</FileDropTargetBase>
            <InputBase
              id={`${id}-input`}
              type="file"
              tabIndex={0}
              accept={accept}
              multiple={allowMultiple}
              required={required && !hasFile}
              disabled={disabled}
              aria-describedby={description ? `${id}-description` : undefined}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              onChange={(event) => {
                const list = event.currentTarget.files;
                if (list?.length) pick(list);
                event.currentTarget.value = '';
              }}
            />
          </div>
        )}
        <p aria-live="polite" className="text-p-xs text-danger-600 empty:hidden">
          {rejected}
        </p>
      </FieldFrame>
    );
  },
});
