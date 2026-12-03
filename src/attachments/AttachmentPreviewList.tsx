import { useRef, useState } from "react";
import type { ComponentProps } from "react";
import { AttachmentList } from "./AttachmentList";
import { AttachmentPreviewDialog } from "./AttachmentPreviewDialog";

/** Shared in-app opening flow. The caller supplies files and optional context, not domain state. */
export function AttachmentPreviewList({
  ...props
}: Omit<ComponentProps<typeof AttachmentList>, "onPreview">) {
  const [selectedId, setSelectedId] = useState<string>();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const selectedAttachment = props.attachments.find((attachment) => attachment.id === selectedId);
  return (
    <div className="min-w-0" onClick={(event) => event.stopPropagation()}>
      <AttachmentList
        {...props}
        onPreview={(attachment, trigger) => {
          triggerRef.current = trigger;
          setSelectedId(attachment.id);
        }}
      />
      {selectedAttachment && (
        <AttachmentPreviewDialog
          key={selectedAttachment.id}
          attachment={selectedAttachment}
          onClose={() => setSelectedId(undefined)}
          onReturnFocus={() => triggerRef.current?.focus({ preventScroll: true })}
        />
      )}
    </div>
  );
}
