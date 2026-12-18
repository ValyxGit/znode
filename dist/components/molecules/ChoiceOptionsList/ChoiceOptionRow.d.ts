import type { ButtonHTMLAttributes, ReactNode } from 'react';
export type ChoiceOptionRowProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onSelect'> & {
    label: ReactNode;
    /** Inline muted text beside the label (e.g. the dates of a preset range). */
    description?: ReactNode;
    /** Muted line under the label. */
    hint?: ReactNode;
    leading?: ReactNode;
    onSelect: () => void;
    shortcut?: number | string;
    /** Set for single-select rows: the row is a radio and shows a tick when selected. */
    selected?: boolean;
    /** Set for rows that open a panel underneath. */
    expanded?: boolean;
    ariaControls?: string;
    /** Trailing chevron on rows that are not selected. Default true. */
    showChevron?: boolean;
    /** neutral-700 labels instead of the foreground colour (Figma "Date range picker"). */
    subdued?: boolean;
};
/**
 * One row of a ChoiceOptionsList: number badge, label, and a chevron (or a tick once selected).
 * Figma "Single-select list / Numbered": 36px rows (48px with a hint line) 4px apart, a 20px badge and 12px gaps.
 */
export declare function ChoiceOptionRow({ label, description, hint, leading, onSelect, shortcut, selected, expanded, ariaControls, showChevron, subdued, className, ...buttonProps }: ChoiceOptionRowProps): import("react").JSX.Element;
//# sourceMappingURL=ChoiceOptionRow.d.ts.map