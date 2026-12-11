import { useId, useRef, useState } from 'react';
import { ButtonBase } from '@/components/atoms/Button';
import { FileAttachmentBase } from '@/components/atoms/FileAttachment';
import {
  FileDropTargetBase,
  acceptHint,
  checkFiles,
  formatBytes,
  pendingUploadIssues,
  useFileUploads,
} from '@/components/atoms/FileDropTarget';
import { FieldFrame, defineComponent } from '@/contract';
import { cn } from '@/lib/utils';
import { FileUploadPropsSchema, FileUploadValueSchema, fileUploadMeta } from './FileUpload.schema';
import { AlertCircleIcon, CancelIcon, CheckCircleIcon, Icon, UploadIcon } from '@/icons';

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
    const { validation, replaceLabel = 'Replace file' } = props;
    const dropLabel = props.dropLabel ?? 'Drop a file here or browse';
    const hint = props.dropDescription ?? acceptHint(accept, maxSize);
    const replaceInput = useRef<HTMLInputElement>(null);
    // One file replaces the drop area, as in the Figma "File upload / Validated" state.
    const single = !allowMultiple && hasFile;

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
        <div className="space-y-2">
          {hasFile && (
            <ul aria-labelledby={label ? `${id}-label` : undefined} className="space-y-2">
              {files.map((file) => (
                <li key={file.name}>
                  <FileAttachmentBase
                    appearance="row"
                    name={file.name}
                    details={
                      uploading.has(file.name)
                        ? 'Uploading…'
                        : (single && validation?.details) || formatBytes(file.size)
                    }
                    actions={
                      !readOnly && (
                        <>
                          {single && (
                            <ButtonBase
                              type="button"
                              size="sm"
                              variant="ghost"
                              disabled={disabled}
                              className="px-2 text-p-sm font-normal text-neutral-700"
                              onClick={() => replaceInput.current?.click()}
                            >
                              <Icon icon={UploadIcon} size={16} aria-hidden="true" />
                              {replaceLabel}
                            </ButtonBase>
                          )}
                          <ButtonBase
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            disabled={disabled}
                            aria-label={`Remove ${file.name}`}
                            onClick={() => change(files.filter((f) => f !== file))}
                          >
                            <Icon icon={CancelIcon} size={16} aria-hidden="true" />
                          </ButtonBase>
                        </>
                      )
                    }
                  />
                </li>
              ))}
            </ul>
          )}
          {single && !readOnly && (
            // "Replace file" opens the picker through this hidden input.
            <input
              ref={replaceInput}
              type="file"
              hidden
              tabIndex={-1}
              accept={accept}
              aria-label={replaceLabel}
              disabled={disabled}
              onChange={(event) => {
                const list = [...(event.currentTarget.files ?? [])];
                event.currentTarget.value = '';
                if (list.length) pick(list);
              }}
            />
          )}
          {!readOnly && !single && (
            <FileDropTargetBase
              id={`${id}-input`}
              label={dropLabel}
              description={hint || undefined}
              accept={accept}
              multiple={allowMultiple}
              disabled={disabled}
              required={required && !hasFile}
              invalid={Boolean(problem)}
              aria-labelledby={label ? `${id}-label` : undefined}
              aria-label={label ? undefined : dropLabel}
              aria-describedby={description ? `${id}-description` : undefined}
              onFiles={pick}
            />
          )}
          {single && validation && (
            <p
              className={cn(
                'flex items-center gap-2 text-p-xs',
                validation.status === 'valid' ? 'text-muted-foreground' : 'text-danger-600',
              )}
            >
              <Icon
                icon={validation.status === 'valid' ? CheckCircleIcon : AlertCircleIcon}
                size={16}
                aria-hidden="true"
                className="shrink-0"
              />
              {validation.message}
            </p>
          )}
          <p aria-live="polite" className="text-p-xs text-danger-600 empty:hidden">
            {problem}
          </p>
        </div>
      </FieldFrame>
    );
  },
});
