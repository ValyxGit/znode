import { useRef } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
} from "@/primitives/alert-dialog";

interface DiscardChangesDialogProps {
  open: boolean;
  onDiscard: () => void;
  onCancel: () => void;
  title?: string;
  description?: string;
  cancelLabel?: string;
  discardLabel?: string;
}

export function DiscardChangesDialog({
  open,
  onDiscard,
  onCancel,
  title = "Discard Unsaved Changes?",
  description = "You have unsaved changes that will be lost. Are you sure you want to leave?",
  cancelLabel = "Keep Editing",
  discardLabel = "Discard Changes",
}: DiscardChangesDialogProps) {
  const cancelButton = useRef<HTMLButtonElement>(null);
  return (
    <AlertDialog
      open={open}
      onOpenChange={(o) => {
        if (!o) onCancel();
      }}
    >
      <AlertDialogContent
        className="w-[400px] max-w-[92vw] p-0 gap-0 rounded-tile border border-neutral-200 shadow-[0px_20px_24px_-4px_rgba(16,24,40,0.08),0px_8px_8px_-4px_rgba(16,24,40,0.03)]"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          cancelButton.current?.focus();
        }}
      >
        {/* Title row */}
        <div className="flex items-center justify-between px-[16px] h-[48px]">
          <AlertDialogTitle
            className="text-p-sm leading-[24px] text-neutral-900 m-0"
            style={{ fontWeight: 600 }}
          >
            {title}
          </AlertDialogTitle>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="size-[20px] flex items-center justify-center text-neutral-500 hover:text-neutral-900 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-chip"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M15 5L5 15M5 5L15 15"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
        <div className="border-t border-neutral-200" />

        {/* Body */}
        <div className="px-[16px] py-[16px]">
          <AlertDialogDescription
            className="text-p-sm leading-[20px] text-neutral-700 m-0"
            style={{ fontWeight: 400 }}
          >
            {description}
          </AlertDialogDescription>
        </div>
        <div className="border-t border-neutral-200" />

        {/* Footer */}
        <div className="flex justify-end gap-[12px] px-[16px] py-[12px]">
          <button
            type="button"
            ref={cancelButton}
            onClick={onCancel}
            className="h-[36px] px-[16px] rounded-control text-p-sm text-neutral-700 bg-white border border-neutral-300 shadow-control hover:bg-neutral-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
            style={{ fontWeight: 500 }}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onDiscard}
            className="h-[36px] px-[16px] rounded-control text-p-sm text-white bg-danger-500 hover:bg-danger-600 border border-danger-500 shadow-control cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger-500 focus-visible:ring-offset-2"
            style={{ fontWeight: 500 }}
          >
            {discardLabel}
          </button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
