import { useId } from 'react';
import { cn } from '@/lib/utils';

export type RadioGroupOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export type RadioGroupProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: RadioGroupOption[];
  name?: string;
  className?: string;
  description?: string;
};

/** Accessible vertical radio list (Finova / agent draft pattern). */
function RadioGroup({
  label,
  value,
  onChange,
  options,
  name: nameProp,
  className,
  description,
}: RadioGroupProps) {
  const autoId = useId();
  const name = nameProp ?? `radio-${autoId}`;
  const descriptionId = description ? `${autoId}-desc` : undefined;

  return (
    <fieldset className={cn('flex flex-col gap-2', className)} aria-describedby={descriptionId}>
      <legend className="sr-only">{label}</legend>
      <span className="text-p-sm font-medium text-foreground">{label}</span>
      {description && (
        <p id={descriptionId} className="text-p-sm text-muted-foreground">
          {description}
        </p>
      )}
      <div className="flex flex-col gap-1.5" role="radiogroup" aria-label={label}>
        {options.map((opt) => {
          const checked = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              name={name}
              aria-checked={checked}
              disabled={opt.disabled}
              onClick={() => !opt.disabled && onChange(opt.value)}
              className={cn(
                'flex items-center gap-2.5 rounded-control py-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring',
                opt.disabled && 'cursor-not-allowed opacity-50',
              )}
            >
              <span
                className={cn(
                  'flex size-4 shrink-0 items-center justify-center rounded-full border-[1.5px] transition-colors',
                  checked ? 'border-brand-500' : 'border-neutral-300 dark:border-border',
                )}
                aria-hidden
              >
                {checked && <span className="size-2 rounded-full bg-brand-500" />}
              </span>
              <span className={cn('text-p-sm', checked ? 'font-medium text-foreground' : 'text-muted-foreground')}>
                {opt.label}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

RadioGroup.displayName = 'RadioGroup';

export { RadioGroup };
