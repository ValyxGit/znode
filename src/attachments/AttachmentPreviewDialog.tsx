import { useRef, useState } from "react";
import type { AttachmentDescriptor } from "@/types/attachments";
import {
  getOriginalAttachmentDownload,
  isAttachmentPreviewUnavailable,
} from "@/lib/attachment-preview";
import { getAttachmentKind } from "@/lib/attachments";
import { Button } from "@/primitives/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/primitives/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/primitives/select";
import { AttachmentFileIcon } from "./AttachmentFileIcon";
import { AttachmentPreviewContent } from "./AttachmentPreviewContent";

export function AttachmentPreviewDialog({
  attachment,
  onClose,
  onReturnFocus,
}: {
  attachment: AttachmentDescriptor;
  onClose: () => void;
  onReturnFocus: () => void;
}) {
  const titleRef = useRef<HTMLSpanElement>(null);
  const scenarioRef = useRef<HTMLButtonElement>(null);
  const readingPosition = useRef(0);
  const sample = attachment.version?.startsWith("demo-");
  const [scenario, setScenario] = useState({ attachmentId: attachment.id, value: "preview" });
  const previewState = scenario.attachmentId === attachment.id ? scenario.value : "preview";
  const previewAttachment: AttachmentDescriptor =
    sample && (previewState === "loading" || previewState === "unavailable")
      ? { ...attachment, previewStatus: previewState === "loading" ? "processing" : "unavailable" }
      : attachment;
  const downloadUrl = getOriginalAttachmentDownload(attachment, window.location.origin);
  const unavailable = isAttachmentPreviewUnavailable(previewAttachment, window.location.origin);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="flex h-[calc(100vh-2rem)] w-[calc(100%-2rem)] max-w-none flex-col gap-0 overflow-hidden rounded-tile border-neutral-200 p-0 shadow-overlay sm:max-w-none lg:h-[calc(100vh-4rem)] lg:w-[calc(100%-4rem)] motion-reduce:animate-none"
        onClick={(event) => event.stopPropagation()}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          titleRef.current?.focus();
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          onReturnFocus();
        }}
      >
        <header className="flex h-13 shrink-0 items-center justify-between gap-3 border-b border-neutral-200 bg-background px-4">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {getAttachmentKind(attachment) === "pdf" ? (
              <img
                src="/attachments/preview-header/pdf.svg"
                alt=""
                aria-hidden="true"
                className="shrink-0 dark:invert"
              />
            ) : (
              <AttachmentFileIcon attachment={attachment} size={20} />
            )}
            <div className="min-w-0">
              <DialogTitle
                className="truncate text-p-sm font-medium leading-6 text-neutral-700 outline-none"
                title={attachment.fileName}
                dir="auto"
              >
                <span ref={titleRef} tabIndex={-1} className="outline-none">
                  {attachment.fileName}
                </span>
              </DialogTitle>
              <DialogDescription className="sr-only">
                Read-only attachment preview
              </DialogDescription>
            </div>
          </div>
          <div className="-mr-1.5 flex shrink-0 items-center gap-2.5">
            {sample && (
              <Select
                value={previewState}
                onValueChange={(value) => setScenario({ attachmentId: attachment.id, value })}
              >
                <SelectTrigger
                  ref={scenarioRef}
                  aria-label="Preview scenario"
                  title="Demo preview scenario"
                  className="h-8 gap-2 rounded-control bg-background text-p-sm"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="preview">Preview</SelectItem>
                  <SelectItem value="loading">Loading</SelectItem>
                  <SelectItem value="unavailable">Not available</SelectItem>
                  <SelectItem value="error">Error</SelectItem>
                </SelectContent>
              </Select>
            )}
            {!unavailable &&
              !(sample && previewState === "error") &&
              (downloadUrl ? (
                <Button
                  variant="secondary"
                  asChild
                  className="size-8 gap-2 rounded-control p-0 font-medium text-neutral-800 shadow-button sm:w-auto sm:px-3"
                >
                  <a href={downloadUrl} download={attachment.fileName}>
                    <img
                      src="/attachments/preview-header/download.svg"
                      alt=""
                      aria-hidden="true"
                      className="shrink-0 dark:invert"
                    />
                    <span className="sr-only sm:not-sr-only">Download</span>
                  </a>
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  disabled
                  className="size-8 gap-2 rounded-control p-0 font-medium text-neutral-800 shadow-button sm:w-auto sm:px-3"
                  title={
                    sample
                      ? "The original file isn't available for this sample"
                      : "Original download is unavailable"
                  }
                >
                  <img
                    src="/attachments/preview-header/download.svg"
                    alt=""
                    aria-hidden="true"
                    className="shrink-0 dark:invert"
                  />
                  <span className="sr-only sm:not-sr-only">Download</span>
                </Button>
              ))}
            <Button
              type="button"
              size="icon"
              aria-label="Close attachment preview"
              title="Close preview (Esc)"
              onClick={onClose}
            >
              <img
                src="/attachments/preview-header/close.svg"
                alt=""
                aria-hidden="true"
                className="shrink-0 dark:invert"
              />
            </Button>
          </div>
        </header>
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <AttachmentPreviewContent
            key={`${attachment.id}:${previewState}`}
            attachment={previewAttachment}
            showError={!!sample && previewState === "error"}
            onRetry={() => {
              setScenario({ attachmentId: attachment.id, value: "preview" });
              scenarioRef.current?.focus();
            }}
            query=""
            textSize="default"
            initialScroll={readingPosition.current}
            onScroll={(position) => {
              readingPosition.current = position;
            }}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
