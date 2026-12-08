import { useId, type ReactNode } from 'react';
import { File01Icon } from '@hugeicons-pro/core-stroke-standard';
import { BlockPrompt } from '@/chat-session/molecules/BlockPrompt';
import { Button } from '@/primitives/button';
import { CardIcon } from '@/primitives/card-icon';
import { Input } from '@/primitives/input';
import { FileDropTargetLabel } from '@/chat-session/atoms/FileDropTarget';
import { useChatBlockDiagnostics } from '@/chat-session/protocol/ChatBlockDiagnosticsContext';
import { validateChatProps } from '@/chat-session/protocol/validateChatProps';
import { cn } from '@/lib/utils';
import { FileSourcePickerLlmPropsSchema, type FileSourcePickerProps } from './FileSourcePicker.schema';

export function FileSourcePicker(props: FileSourcePickerProps) {
  const diagnostics = useChatBlockDiagnostics();
  validateChatProps(
    FileSourcePickerLlmPropsSchema,
    props,
    'FileSourcePicker',
    FileSourcePickerLlmPropsSchema,
    diagnostics,
  );
  const {
    title,
    slots,
    activeSlotId,
    accept = '.csv,text/csv',
    replaceMode = false,
    uploading = false,
    errorMessage,
    stagedName,
    onSelectFiles,
    onAnswer,
    onDirtyChange,
    onRemove,
  } = props;

  const id = useId();
  const slot = slots.find((s) => s.id === activeSlotId) ?? slots[0];
  const hasFile = Boolean(stagedName);

  return (
    <BlockPrompt title={title}>
      {slot ? <p className="text-p-sm font-medium">{slot.label}</p> : null}
      <div
        className={cn(
          'flex min-w-0 flex-wrap items-center gap-2 rounded-control border border-border bg-background',
          hasFile ? 'p-2' : 'border-dashed',
          uploading && 'opacity-50',
        )}
      >
        {hasFile ? <FileSummary name={stagedName!} onRemove={onRemove} /> : null}
        <label
          className={cn(
            'relative flex min-h-14 w-full cursor-pointer items-center px-3 py-2',
            hasFile && 'min-h-8 w-auto flex-1',
            uploading && 'pointer-events-none',
          )}
        >
          <FileDropTargetLabel description={hasFile ? undefined : 'Up to 1 MB'}>
            {hasFile ? (replaceMode ? 'Replace file' : 'Replace') : 'Drop file here or browse'}
          </FileDropTargetLabel>
          <Input
            id={`${id}-file`}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            type="file"
            accept={accept}
            disabled={uploading}
            onChange={(event) => {
              const files = event.currentTarget.files;
              if (files?.length) {
                onSelectFiles(files);
                onDirtyChange?.();
              }
            }}
          />
        </label>
      </div>
      {errorMessage ? (
        <p className="text-p-sm text-danger-600" role="alert">
          {errorMessage}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button type="button" variant="primary" disabled={!hasFile || uploading} onClick={onAnswer}>
          Continue
        </Button>
      </div>
    </BlockPrompt>
  );
}

function FileSummary({ name, onRemove }: { name: string; onRemove?: () => void }) {
  return (
    <FileSummaryRow name={name}>
      {onRemove ? (
        <Button type="button" size="sm" variant="ghost" onClick={onRemove}>
          Remove
        </Button>
      ) : null}
    </FileSummaryRow>
  );
}

function FileSummaryRow({ name, children }: { name: string; children?: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <CardIcon icon={File01Icon} />
      <p className="min-w-0 flex-1 break-words text-p-sm">{name}</p>
      {children}
    </div>
  );
}
