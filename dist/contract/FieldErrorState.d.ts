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
export declare function FieldErrorState({ label, error, className }: FieldErrorStateProps): import("react").JSX.Element;
//# sourceMappingURL=FieldErrorState.d.ts.map