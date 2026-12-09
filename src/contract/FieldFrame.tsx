import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type FieldFrameProps = {
  label?: string;
  description?: string;
  required?: boolean;
  /**
   * `field` (default): a small label above a control.
   * `question`: a heading for an organism that is the main question of a card (SingleSelect, DateRange, …).
   */
  variant?: 'field' | 'question';
  /** Id of the control the label names (a `<label for>`). Only for `field`. */
  htmlFor?: string;
  /** Id for the label text, referenced by the group's `aria-labelledby`. */
  labelId?: string;
  descriptionId?: string;
  className?: string;
  children: ReactNode;
};

/** Label, required marker and helper text around a component's control. Every field uses it, so they all look alike. */
export function FieldFrame({
  label,
  description,
  required,
  variant = 'field',
  htmlFor,
  labelId,
  descriptionId,
  className,
  children,
}: FieldFrameProps) {
  const text = label && (
    <>
      {label}
      {required && (
        <span aria-hidden="true" className="ms-0.5 text-danger-600">
          *
        </span>
      )}
    </>
  );

  if (variant === 'question') {
    return (
      <div className={cn('min-w-0 space-y-3', className)}>
        {(label || description) && (
          <div className="space-y-1">
            {text && (
              <h3 id={labelId} className="text-p-md font-medium text-neutral-700 dark:text-foreground">
                {text}
              </h3>
            )}
            {description && (
              <p id={descriptionId} className="text-p-sm text-muted-foreground">
                {description}
              </p>
            )}
          </div>
        )}
        {children}
      </div>
    );
  }

  const labelClass = 'block text-p-sm font-medium text-neutral-700 dark:text-foreground';
  return (
    <div className={cn('min-w-0 space-y-1.5', className)}>
      {text &&
        (htmlFor ? (
          <label htmlFor={htmlFor} id={labelId} className={labelClass}>
            {text}
          </label>
        ) : (
          <span id={labelId} className={labelClass}>
            {text}
          </span>
        ))}
      {description && (
        <p id={descriptionId} className="text-p-xs text-muted-foreground">
          {description}
        </p>
      )}
      {children}
    </div>
  );
}
