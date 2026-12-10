import { cn } from '@/lib/utils';
import type { ErrorEvent } from './events';

export type FieldErrorStateProps = {
  /** Shown to the user, e.g. the field's label. Falls back to a generic message. */
  label?: string;
  error: Pick<ErrorEvent, 'component' | 'kind' | 'path'>;
  className?: string;
};

/**
 * Optional fallback for the host. Components render nothing when their props are invalid or they fail while
 * rendering; they only report `onError`. A host that wants to show the user something can render this.
 */
export function FieldErrorState({ label, error, className }: FieldErrorStateProps) {
  return (
    <div
      role="alert"
      data-slot="field-error-state"
      data-component={error.component}
      data-error-kind={error.kind}
      data-error-path={error.path}
      className={cn(
        'rounded-control border border-danger-200 bg-danger-50 px-3 py-2 text-p-sm text-danger-700',
        className,
      )}
    >
      {label ? `“${label}” couldn’t be shown.` : 'This part of the card couldn’t be shown.'}
    </div>
  );
}
