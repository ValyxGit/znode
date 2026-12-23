import * as RadixSelect from '@radix-ui/react-select';
import * as React from 'react';

import { cn } from '@/lib/utils';
import '@/styles/overlay-motion.css';
import '@/styles/dropdown-sizing.css';
import { ChevronDownIcon, ChevronUpIcon, Icon, TickIcon } from '@/icons';

function SelectBase(props: React.ComponentProps<typeof RadixSelect.Root>) {
  return <RadixSelect.Root data-slot="select" {...props} />;
}

function SelectValue(props: React.ComponentProps<typeof RadixSelect.Value>) {
  return <RadixSelect.Value data-slot="select-value" {...props} />;
}

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof RadixSelect.Trigger>,
  React.ComponentProps<typeof RadixSelect.Trigger>
>(function SelectTrigger({ className, children, ...props }, ref) {
  return (
    <RadixSelect.Trigger
      ref={ref}
      data-slot="select-trigger"
      className={cn(
        'flex h-control min-w-20 items-center justify-between gap-1 rounded-control border border-neutral-200 bg-white px-3 text-p-sm text-foreground outline-none transition-[border-color,box-shadow] focus-visible:border-brand-500 focus-visible:ring-2 focus-visible:ring-brand-500/20 disabled:pointer-events-none disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {children}
      <RadixSelect.Icon asChild>
        <Icon icon={ChevronDownIcon} size={12} className="text-neutral-500" />
      </RadixSelect.Icon>
    </RadixSelect.Trigger>
  );
});

const SelectContent = React.forwardRef<
  React.ElementRef<typeof RadixSelect.Content>,
  React.ComponentProps<typeof RadixSelect.Content>
>(function SelectContent({ className, children, position = 'popper', collisionPadding = 8, ...props }, ref) {
  return (
    <RadixSelect.Portal>
      <RadixSelect.Content
        ref={ref}
        data-slot="select-content"
        collisionPadding={collisionPadding}
        position={position}
        className={cn(
          'z-50 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-control border border-neutral-200 bg-white text-neutral-700 shadow-popover ',
          className,
        )}
        {...props}
      >
        <SelectScrollUpButton />
        <RadixSelect.Viewport className="min-h-0 p-1">{children}</RadixSelect.Viewport>
        <SelectScrollDownButton />
      </RadixSelect.Content>
    </RadixSelect.Portal>
  );
});

const SelectItem = React.forwardRef<
  React.ElementRef<typeof RadixSelect.Item>,
  React.ComponentProps<typeof RadixSelect.Item>
>(function SelectItem({ className, children, ...props }, ref) {
  return (
    <RadixSelect.Item
      ref={ref}
      data-slot="select-item"
      className={cn(
        'relative flex h-7 cursor-default select-none items-center rounded-chip py-1 pe-7 ps-2 text-l-md outline-none focus:bg-neutral-50 focus:text-neutral-900 data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        className,
      )}
      {...props}
    >
      <RadixSelect.ItemText>{children}</RadixSelect.ItemText>
      <span className="absolute end-2 flex size-3.5 items-center justify-center">
        <RadixSelect.ItemIndicator>
          <Icon icon={TickIcon} size={14} className="text-brand-600" />
        </RadixSelect.ItemIndicator>
      </span>
    </RadixSelect.Item>
  );
});

function SelectScrollUpButton({ className, ...props }: React.ComponentProps<typeof RadixSelect.ScrollUpButton>) {
  return (
    <RadixSelect.ScrollUpButton
      className={cn('flex h-7 cursor-default items-center justify-center bg-white', className)}
      {...props}
    >
      <Icon icon={ChevronUpIcon} size={14} />
    </RadixSelect.ScrollUpButton>
  );
}

function SelectScrollDownButton({ className, ...props }: React.ComponentProps<typeof RadixSelect.ScrollDownButton>) {
  return (
    <RadixSelect.ScrollDownButton
      className={cn('flex h-7 cursor-default items-center justify-center bg-white', className)}
      {...props}
    >
      <Icon icon={ChevronDownIcon} size={14} />
    </RadixSelect.ScrollDownButton>
  );
}

export { SelectBase, SelectContent, SelectItem, SelectTrigger, SelectValue };
