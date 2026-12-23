import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const LABEL = 'text-label text-foreground';
const DESCRIPTION = 'text-description text-muted-foreground';

export type FieldFrameProps = {
  label?: string;
  description?: string;
  required?: boolean;
  /**
   * `field` (default): a small label above a control.
   * `question`: a heading for an organism that is the main question of a card (SingleSelect, DateRange, …).
   * `row`: a label in a column of at least 64px beside the control, for one line of a larger form (the "To" and
   * "Subject" lines of EmailDraft). The description is read by screen readers only.
   */
  variant?: 'field' | 'question' | 'row';
  /** `question` only: an icon or logo tile before the heading (e.g. the email or provider mark). */
  leading?: ReactNode;
  /** `question` only: a control at the end of the heading row (e.g. close or back). */
  end?: ReactNode;
  /** Id of the control the label names (a `<label for>`). For `field` and `row`. */
  htmlFor?: string;
  /** Id for the label text, referenced by the group's `aria-labelledby`. */
  labelId?: string;
  descriptionId?: string;
  className?: string;
  children: ReactNode;
};

/**
 * Label, required marker and helper text around a component's control. Every field uses it, so they all look alike.
 * Every variant uses the same type, set by `--text-label` and `--text-description` in `src/styles/theme.css` (see the
 * component-typography skill). The red star is the only visible sign that a field is required.
 */
export function FieldFrame({
  label,
  description,
  required,
  variant = 'field',
  leading,
  end,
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
    const heading = (label || description) && (
      <div className="min-w-0 flex-1">
        {text && (
          <h3 id={labelId} className={LABEL}>
            {text}
          </h3>
        )}
        {description && (
          <p id={descriptionId} className={DESCRIPTION}>
            {description}
          </p>
        )}
      </div>
    );
    return (
      <div className={cn('flex min-w-0 flex-col gap-3', className)}>
        {(heading || leading || end) && (
          // A header with a leading tile and a description (Figma "Credential form") sits 16px above the content,
          // not 12. A tile with a one-line heading (Figma "Email builder") centres the heading on the tile.
          <div
            className={cn(
              'flex min-w-0 gap-3',
              leading && !description ? 'items-center' : 'items-start',
              leading && description && 'pb-1',
            )}
          >
            {leading}
            {heading}
            {end && <div className="ms-auto shrink-0">{end}</div>}
          </div>
        )}
        {children}
      </div>
    );
  }

  if (variant === 'row') {
    const rowLabel = cn(LABEL, 'min-w-16 shrink-0');
    return (
      <div className={cn('flex min-w-0 items-center gap-3', className)}>
        {text &&
          (htmlFor ? (
            <label htmlFor={htmlFor} id={labelId} className={rowLabel}>
              {text}
            </label>
          ) : (
            <span id={labelId} className={rowLabel}>
              {text}
            </span>
          ))}
        {description && (
          <p id={descriptionId} className="sr-only">
            {description}
          </p>
        )}
        {children}
      </div>
    );
  }

  const labelClass = cn(LABEL, 'block');
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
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
        <p id={descriptionId} className={DESCRIPTION}>
          {description}
        </p>
      )}
      {children}
    </div>
  );
}
