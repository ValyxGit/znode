import { useId, useState } from 'react';
import { defineComponent } from '@/contract';
import {
  FileDropTargetPropsSchema,
  FileDropTargetValueSchema,
  fileDropTargetMeta,
  type FileItem,
} from './FileDropTarget.schema';
import { FileDropTargetBase, acceptHint, checkFiles, formatBytes } from './FileDropTargetBase';
import { pendingUploadIssues, useFileUploads } from './uploadFiles';

function summary(files: readonly FileItem[], uploading: ReadonlySet<string>): string {
  if (uploading.size) return `Uploading ${[...uploading].join(', ')}…`;
  if (files.length === 1) return `${files[0]!.name} · ${formatBytes(files[0]!.size)}`;
  return `${files.length} files`;
}

/**
 * A drop area on its own: drop files or click to browse. Accepted files are sent up as data with trigger
 * `commit`; the muted line then names them. Files outside `accept` or `maxSize` are left out with a message.
 * With `upload`, each file is sent to that endpoint first and its value gains the returned `id`.
 * Never submits.
 */
export const FileDropTarget = defineComponent({
  name: 'FileDropTarget',
  tier: 'atom',
  category: 'field',
  propsSchema: FileDropTargetPropsSchema,
  valueSchema: FileDropTargetValueSchema,
  meta: fileDropTargetMeta,
  validateValue: (value, { upload }) => pendingUploadIssues(value, upload),
  render: function FileDropTargetView({ props, ctx }) {
    const { label, description, required, disabled, readOnly, accept, allowMultiple, maxSize, upload } = props;
    const id = useId();
    const { files, uploading, failure, change, itemFor } = useFileUploads({
      upload,
      initial: props.value ?? [],
      onValue: (next) => ctx.emit(next, 'commit'),
    });
    const [rejected, setRejected] = useState<string | null>(null);
    const problem = rejected ?? failure;
    const hint = description ?? acceptHint(accept, maxSize, allowMultiple);

    function pick(list: File[]) {
      const { ok, problem: message } = checkFiles(list, { accept, maxSize });
      setRejected(message);
      if (!ok.length) return;
      const picked = allowMultiple ? ok : ok.slice(0, 1);
      const items = picked.map(itemFor);
      const next = allowMultiple
        ? [...files.filter((file) => !items.some((item) => item.name === file.name)), ...items]
        : items;
      change(next, picked);
    }

    return (
      <div className="flex min-w-0 flex-col gap-2">
        <FileDropTargetBase
          id={`${id}-input`}
          label={label ?? (allowMultiple ? 'Drop files here or browse' : 'Drop a file here or browse')}
          description={files.length ? summary(files, uploading) : hint || undefined}
          accept={accept}
          multiple={allowMultiple}
          // A read-only drop area shows its files and takes no more.
          disabled={disabled || readOnly}
          required={required && files.length === 0}
          invalid={Boolean(problem)}
          aria-describedby={problem ? `${id}-problem` : undefined}
          onFiles={pick}
        />
        {problem && (
          <p id={`${id}-problem`} role="alert" className="text-p-xs text-danger-600">
            {problem}
          </p>
        )}
      </div>
    );
  },
});
