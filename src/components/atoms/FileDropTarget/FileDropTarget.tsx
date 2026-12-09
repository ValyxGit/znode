import { useId, useState } from 'react';
import { defineComponent } from '@/contract';
import {
  FileDropTargetPropsSchema,
  FileDropTargetValueSchema,
  fileDropTargetMeta,
  type FileItem,
} from './FileDropTarget.schema';
import { FileDropTargetBase, acceptHint, checkFiles, formatBytes } from './FileDropTargetBase';

function summary(files: readonly FileItem[]): string {
  if (files.length === 1) return `${files[0]!.name} · ${formatBytes(files[0]!.size)}`;
  return `${files.length} files`;
}

/**
 * A drop area on its own: drop files or click to browse. Accepted files are sent up as data with trigger
 * `commit`; the muted line then names them. Files outside `accept` or `maxSize` are left out with a message.
 * Never submits.
 */
export const FileDropTarget = defineComponent({
  name: 'FileDropTarget',
  tier: 'atom',
  category: 'field',
  propsSchema: FileDropTargetPropsSchema,
  valueSchema: FileDropTargetValueSchema,
  meta: fileDropTargetMeta,
  render: function FileDropTargetView({ props, ctx }) {
    const { label, description, required, disabled, readOnly, accept, allowMultiple, maxSize } = props;
    const id = useId();
    const [files, setFiles] = useState<FileItem[]>(props.value ?? []);
    const [problem, setProblem] = useState<string | null>(null);
    const hint = description ?? acceptHint(accept, maxSize);

    function pick(list: File[]) {
      const { ok, problem: message } = checkFiles(list, { accept, maxSize });
      setProblem(message);
      if (!ok.length) return;
      const items = ok.map((file) => ({ name: file.name, size: file.size, type: file.type, file }));
      const next = allowMultiple
        ? [...files.filter((file) => !items.some((item) => item.name === file.name)), ...items]
        : items.slice(0, 1);
      setFiles(next);
      ctx.emit(next, 'commit');
    }

    return (
      <div className="flex min-w-0 flex-col gap-2">
        <FileDropTargetBase
          id={`${id}-input`}
          label={label ?? (allowMultiple ? 'Drop files here or browse' : 'Drop a file here or browse')}
          description={files.length ? summary(files) : hint || undefined}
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
