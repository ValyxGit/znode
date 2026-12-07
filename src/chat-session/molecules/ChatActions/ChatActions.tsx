import { useId, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Delete02Icon,
  MoreHorizontalIcon,
  PencilEdit01Icon,
  WorkflowCircle01Icon,
} from '@hugeicons-pro/core-stroke-standard';
import { DiscardChangesDialog } from '@/chat-session/molecules/DiscardChangesDialog';
import { Button } from '@/primitives/button';
import { Dialog, DialogContent, DialogTitle } from '@/primitives/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/primitives/dropdown-menu';
import { Input } from '@/primitives/input';
import { Label } from '@/primitives/label';

export type TdsChatAction = 'workflow' | 'rename' | 'delete';

export function TdsChatHeaderActions({ onAction }: { onAction: (action: TdsChatAction) => void }) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <Button type="button" size="sm" variant="secondary" onClick={() => onAction('workflow')}>
        <HugeiconsIcon icon={WorkflowCircle01Icon} size={16} aria-hidden="true" />
        Create workflow
      </Button>
      <TdsChatMenu onAction={onAction} includeWorkflow={false} />
    </div>
  );
}

export function TdsChatMenu({
  label = 'More options',
  includeWorkflow = true,
  onAction,
}: {
  label?: string;
  includeWorkflow?: boolean;
  onAction: (action: TdsChatAction) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" size="icon-sm" aria-label={label} title={label}>
          <HugeiconsIcon icon={MoreHorizontalIcon} size={16} aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {includeWorkflow && (
          <DropdownMenuItem onSelect={() => onAction('workflow')}>
            <HugeiconsIcon icon={WorkflowCircle01Icon} size={16} aria-hidden="true" />
            Create workflow
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onSelect={() => onAction('rename')}>
          <HugeiconsIcon icon={PencilEdit01Icon} size={16} aria-hidden="true" />
          Rename
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={() => onAction('delete')}>
          <HugeiconsIcon icon={Delete02Icon} size={16} aria-hidden="true" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function TdsChatActionDialog({
  action,
  title,
  onClose,
  onSave,
  onDelete,
}: {
  action: Exclude<TdsChatAction, 'workflow'>;
  title: string;
  onClose: () => void;
  onSave: (name: string) => void;
  onDelete: () => void;
}) {
  const id = useId();
  const [name, setName] = useState(title);
  if (action === 'delete') {
    return (
      <DiscardChangesDialog
        open
        title="Delete chat?"
        description={`Delete “${title}”? This removes the conversation from Recent chats.`}
        cancelLabel="Cancel"
        discardLabel="Delete chat"
        onCancel={onClose}
        onDiscard={onDelete}
      />
    );
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent aria-describedby={undefined}>
        <DialogTitle>Rename chat</DialogTitle>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (name.trim()) onSave(name.trim());
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor={id}>Name</Label>
            <Input
              id={id}
              value={name}
              required
              maxLength={120}
              onChange={(event) => setName(event.currentTarget.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!name.trim()}>
              Rename chat
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
