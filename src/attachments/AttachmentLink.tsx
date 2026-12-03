import { useRef, useState } from "react";

import { formatAttachmentSize, getAttachmentKind } from "@/lib/attachments";
import type { AttachmentDescriptor } from "@/types/attachments";
import { AttachmentFileIcon } from "./AttachmentFileIcon";
import { Button } from "@/primitives/button";
import { AttachmentPreviewDialog } from "./AttachmentPreviewDialog";

export function AttachmentLink({
  attachment,
  density = "compact",
  showSize = false,
  className = "",
  onPreview,
  presentation = "link",
  iconPresentation = presentation === "chip" ? "chip" : "default",
}: {
  attachment: AttachmentDescriptor;
  density?: "compact" | "default";
  showSize?: boolean;
  className?: string;
  onPreview?: (attachment: AttachmentDescriptor, trigger: HTMLButtonElement) => void;
  presentation?: "link" | "chip";
  iconPresentation?: "default" | "chip";
}) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const kind = getAttachmentKind(attachment);
  const size = formatAttachmentSize(attachment.sizeBytes);
  const content = (
    <>
      <AttachmentFileIcon
        attachment={attachment}
        size={presentation === "chip" || density === "compact" ? 16 : 20}
        presentation={iconPresentation}
      />
      <span dir="auto" className="min-w-0 flex-1 truncate text-left">
        {attachment.fileName}
      </span>
      {showSize && size && <span className="shrink-0 text-p-sm text-neutral-500">{size}</span>}
      <span className="sr-only">{`, ${kind} file, opens attachment preview`}</span>
    </>
  );
  const classes = `inline-flex max-w-full items-center gap-2 rounded-control text-brand-500 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-500/20 ${
    density === "compact" ? "min-h-6 text-p-sm" : "min-h-8 px-2 text-p-sm"
  } ${className}`;

  return (
    <span className="contents" onClick={(event) => event.stopPropagation()}>
      <Button
        type="button"
        variant={presentation === "chip" ? "secondary" : "link"}
        size="sm"
        className={
          presentation === "chip"
            ? `h-7 max-w-full justify-start gap-1 rounded-control px-2 py-1 text-p-sm font-normal leading-5 ${className}`
            : `${classes} h-auto justify-start whitespace-normal p-0`
        }
        title={`Preview ${attachment.fileName}`}
        onClick={(event) => {
          event.stopPropagation();
          if (onPreview) {
            onPreview(attachment, event.currentTarget);
          } else {
            triggerRef.current = event.currentTarget;
            setPreviewOpen(true);
          }
        }}
      >
        {content}
      </Button>
      {previewOpen && !onPreview && (
        <AttachmentPreviewDialog
          key={attachment.id}
          attachment={attachment}
          onClose={() => setPreviewOpen(false)}
          onReturnFocus={() => triggerRef.current?.focus({ preventScroll: true })}
        />
      )}
    </span>
  );
}
