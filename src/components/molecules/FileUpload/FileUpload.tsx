import { useId, useState, type ReactNode } from 'react';
import { ButtonBase } from '@/components/atoms/Button';
import { FileTileBase } from '@/components/atoms/FileTile';
import {
  FileDropTargetBase,
  acceptHint,
  checkFiles,
  pendingUploadIssues,
  useFileUploads,
} from '@/components/atoms/FileDropTarget';
import { FieldFrame, defineComponent } from '@/contract';
import { cn } from '@/lib/utils';
import { FileUploadPropsSchema, FileUploadValueSchema, fileUploadMeta } from './FileUpload.schema';
import { AlertCircleIcon, CancelIcon, CheckCircleIcon, Icon, LoadingIcon, type IconData } from '@/icons';

type StatusLineProps = { icon: IconData; danger?: boolean; spin?: boolean; children: ReactNode };

/** The line under the files: reading, a problem, or the host's check. */
function StatusLine({ icon, danger, spin, children }: StatusLineProps) {
  return (
    <p className={cn('flex items-start gap-2 text-p-sm', danger ? 'text-danger-600' : 'text-muted-foreground')}>
      <Icon
        icon={icon}
        size={16}
        aria-hidden="true"
        className={cn('mt-0.5 shrink-0', spin && 'animate-spin motion-reduce:animate-none')}
      />
      <span className="min-w-0 wrap-anywhere">{children}</span>
    </p>
  );
}

/**
 * Asks for one file, or several with `allowMultiple`: a drop area with the chosen files as chips under it. In single
 * mode a new file replaces the current one. The drop area stays, but takes nothing while a file is uploading.
 */
export const FileUpload = defineComponent({
  name: 'FileUpload',
  tier: 'molecule',
  category: 'field',
  propsSchema: FileUploadPropsSchema,
  valueSchema: FileUploadValueSchema,
  meta: fileUploadMeta,
  validateValue: (value, { upload }) => pendingUploadIssues(value, upload),
  render: function FileUploadView({ props, ctx }) {
    const { label, description, required, disabled, readOnly, accept, allowMultiple, maxSize, upload } = props;
    const id = useId();
    const { files, uploading, failure, change, itemFor } = useFileUploads({
      upload,
      initial: props.value ?? [],
      onValue: (next) => ctx.emit(next, 'commit'),
    });
    const [rejected, setRejected] = useState<string | null>(null);
    const problem = rejected ?? failure;
    const hasFile = files.length > 0;
    const reading = uploading.size > 0;
    const { validation, replaceLabel } = props;
    const dropLabel =
      (!allowMultiple && hasFile && replaceLabel) ||
      (props.dropLabel ?? (allowMultiple ? 'Drop files here or browse' : 'Drop a file here or browse'));
    const hint = props.dropDescription ?? acceptHint(accept, maxSize, allowMultiple);
    // The host checks a single file; its result stays until the file changes or a new problem comes up.
    const checked = !allowMultiple && hasFile && !reading && !problem ? validation : undefined;

    function pick(list: File[]) {
      const { ok, problem } = checkFiles(list, { accept, maxSize });
      setRejected(problem);
      if (!ok.length) return;
      const picked = allowMultiple ? ok : ok.slice(0, 1);
      const items = picked.map(itemFor);
      change(allowMultiple ? [...files.filter((f) => !items.some((i) => i.name === f.name)), ...items] : items, picked);
    }

    return (
      <FieldFrame
        variant="question"
        label={label}
        description={description}
        required={required}
        labelId={`${id}-label`}
        descriptionId={`${id}-description`}
      >
        <div className="space-y-3">
          {!readOnly && (
            <FileDropTargetBase
              id={`${id}-input`}
              label={dropLabel}
              description={hint || undefined}
              accept={accept}
              multiple={allowMultiple}
              disabled={disabled}
              busy={reading}
              required={required && !hasFile}
              invalid={Boolean(problem)}
              aria-labelledby={label ? `${id}-label` : undefined}
              aria-label={label ? undefined : dropLabel}
              aria-describedby={cn(description && `${id}-description`, problem && `${id}-status`) || undefined}
              onFiles={pick}
            />
          )}
          {hasFile && (
            <ul aria-labelledby={label ? `${id}-label` : undefined} className="flex flex-wrap gap-2">
              {files.map((file) => (
                <li key={file.name} className="flex max-w-full min-w-0">
                  <FileTileBase
                    appearance="chip"
                    name={file.name}
                    details={checked?.details}
                    actions={
                      !readOnly && (
                        <ButtonBase
                          type="button"
                          variant="ghost"
                          disabled={disabled}
                          aria-label={`Remove ${file.name}`}
                          className="p-0 text-neutral-500 hover:text-foreground active:scale-100"
                          onClick={() => change(files.filter((f) => f !== file))}
                        >
                          <Icon icon={CancelIcon} size={16} aria-hidden="true" />
                        </ButtonBase>
                      )
                    }
                  />
                </li>
              ))}
            </ul>
          )}
          <div id={`${id}-status`} aria-live="polite" className="space-y-2 empty:hidden">
            {reading && (
              <StatusLine icon={LoadingIcon} spin>
                {uploading.size > 1 ? 'Reading the files…' : 'Reading the file…'}
              </StatusLine>
            )}
            {problem && (
              <StatusLine icon={AlertCircleIcon} danger>
                {problem}
              </StatusLine>
            )}
            {checked && (
              <StatusLine
                icon={checked.status === 'valid' ? CheckCircleIcon : AlertCircleIcon}
                danger={checked.status === 'invalid'}
              >
                {checked.message}
              </StatusLine>
            )}
          </div>
        </div>
      </FieldFrame>
    );
  },
});
