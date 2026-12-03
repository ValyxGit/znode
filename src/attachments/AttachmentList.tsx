import type { MouseEvent } from "react";

import { splitVisibleAttachments } from "@/lib/attachments";
import type { AttachmentDescriptor } from "@/types/attachments";
import { AttachmentLink } from "./AttachmentLink";
import { Button } from "@/primitives/button";

export function AttachmentList({
  attachments,
  collapsedLimit = 5,
  expanded = false,
  onShowMore,
  onShowFewer,
  showSize = false,
  onPreview,
  presentation = "link",
}: {
  attachments: readonly AttachmentDescriptor[];
  collapsedLimit?: number;
  expanded?: boolean;
  onShowMore?: () => void;
  onShowFewer?: () => void;
  showSize?: boolean;
  onPreview?: (attachment: AttachmentDescriptor, trigger: HTMLButtonElement) => void;
  presentation?: "link" | "chip";
}) {
  const { visible, hiddenCount } = splitVisibleAttachments(
    attachments,
    expanded ? attachments.length : collapsedLimit,
  );
  const stopAndRun = (callback: () => void) => (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    callback();
  };

  if (attachments.length === 0) return null;

  return (
    <div
      className={
        presentation === "chip"
          ? "flex min-w-0 w-full flex-wrap items-center gap-2"
          : "flex min-w-0 flex-col items-start gap-1.5"
      }
      aria-label="Attachments"
    >
      {visible.map((attachment) => (
        <AttachmentLink
          key={attachment.id}
          attachment={attachment}
          showSize={showSize}
          onPreview={onPreview}
          presentation={presentation}
        />
      ))}
      {attachments.length > collapsedLimit && (expanded ? onShowFewer : onShowMore) && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={
            expanded
              ? "Show fewer attachments"
              : `View ${hiddenCount} more attachment${hiddenCount === 1 ? "" : "s"}`
          }
          aria-expanded={expanded}
          className={
            presentation === "chip"
              ? "h-7 rounded-control bg-neutral-100 px-2 py-1 text-p-sm font-normal leading-5"
              : "h-auto min-h-6 rounded-control p-0 text-left text-p-sm font-medium text-brand-500 hover:underline"
          }
          onClick={stopAndRun(() => (expanded ? onShowFewer : onShowMore)?.())}
        >
          {expanded
            ? "Show fewer attachments"
            : presentation === "chip"
              ? `+${hiddenCount}`
              : `View ${hiddenCount} more attachment${hiddenCount === 1 ? "" : "s"}`}
        </Button>
      )}
    </div>
  );
}
