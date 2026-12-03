import { Cancel01Icon, PlusSignIcon, Upload01Icon } from "@hugeicons-pro/core-stroke-standard";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useRef, useState, type RefObject } from "react";
import type { AttachmentDescriptor } from "@/types/attachments";
import { AttachmentLink } from "@/attachments/AttachmentLink";
import { Button } from "@/primitives/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/primitives/dropdown-menu";
import { Input } from "@/primitives/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/primitives/tooltip";

type LocalAttachment = AttachmentDescriptor & { downloadUrl: string };

export function AgentPromptUploadMenu({
  disabled,
  triggerRef,
  onUpload,
  uploadLabel = "Upload",
}: {
  disabled: boolean;
  triggerRef?: RefObject<HTMLButtonElement>;
  onUpload: () => void;
  uploadLabel?: string;
}) {
  return (
    <DropdownMenu>
      <Tooltip>
        <DropdownMenuTrigger asChild>
          <TooltipTrigger asChild>
            <Button
              ref={triggerRef}
              type="button"
              size="icon"
              aria-label="Add attachment"
              disabled={disabled}
            >
              <HugeiconsIcon icon={PlusSignIcon} size={16} aria-hidden="true" />
            </Button>
          </TooltipTrigger>
        </DropdownMenuTrigger>
        <TooltipContent side="top">Add attachment</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="start" side="top">
        <DropdownMenuItem onSelect={onUpload}>
          <HugeiconsIcon icon={Upload01Icon} size={16} aria-hidden="true" />
          {uploadLabel}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function useAgentPromptAttachments(disabled: boolean) {
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const urls = useRef(new Set<string>());
  const [attachments, setAttachments] = useState<LocalAttachment[]>([]);

  useEffect(() => {
    const activeUrls = urls.current;
    return () => {
      activeUrls.forEach((url) => URL.revokeObjectURL(url));
      activeUrls.clear();
    };
  }, []);

  const uploadControl = (
    <>
      <AgentPromptUploadMenu
        disabled={disabled}
        triggerRef={trigger}
        onUpload={() => input.current?.click()}
      />
      <Input
        ref={input}
        type="file"
        hidden
        multiple
        disabled={disabled}
        aria-label="Upload attachments"
        onChange={(event) => {
          const selected = Array.from(event.currentTarget.files ?? [], (file) => {
            const url = URL.createObjectURL(file);
            urls.current.add(url);
            return {
              id: crypto.randomUUID(),
              fileName: file.name,
              mediaType: file.type,
              sizeBytes: file.size,
              previewUrl: url,
              downloadUrl: url,
            };
          });
          setAttachments((current) => [...current, ...selected]);
          event.currentTarget.value = "";
        }}
      />
    </>
  );

  const attachmentList = attachments.length > 0 && (
    <ul aria-label="Attached files" className="flex min-w-0 flex-wrap gap-2 px-5 pt-4">
      {attachments.map((attachment) => (
        <li key={attachment.id} className="flex min-w-0 max-w-full items-center">
          <AttachmentLink
            attachment={attachment}
            presentation="chip"
            showSize
            className="min-w-0 shrink rounded-e-none"
          />
          <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            className="size-7 rounded-s-none rounded-e-control border-s-0"
            aria-label={`Remove attachment ${attachment.fileName}`}
            disabled={disabled}
            onClick={() => {
              URL.revokeObjectURL(attachment.downloadUrl);
              urls.current.delete(attachment.downloadUrl);
              setAttachments((current) => current.filter(({ id }) => id !== attachment.id));
              trigger.current?.focus();
            }}
          >
            <HugeiconsIcon icon={Cancel01Icon} size={14} aria-hidden="true" />
          </Button>
        </li>
      ))}
    </ul>
  );

  return { uploadControl, attachmentList, hasAttachments: attachments.length > 0 };
}
