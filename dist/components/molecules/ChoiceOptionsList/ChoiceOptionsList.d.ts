import type { ReactNode } from 'react';
export type ChoiceListPresetItem = {
    kind: 'preset';
    id: string;
    label: ReactNode;
    description?: ReactNode;
    hint?: ReactNode;
    leading?: ReactNode;
    shortcut?: number | string;
    disabled?: boolean;
    /** In a `selectable` list: whether this option is the current answer. */
    selected?: boolean;
    /** Extra classes on the row, e.g. to keep it in view while the list scrolls. */
    className?: string;
    onSelect: () => void;
};
export type ChoiceListExpandableItem = {
    kind: 'expandable';
    id: string;
    label: ReactNode;
    hint?: ReactNode;
    leading?: ReactNode;
    shortcut?: number | string;
    expanded: boolean;
    panelId: string;
    onToggle: () => void;
    /** Rendered under the row. Leave out when the parent renders the panel (with `panelId`) elsewhere. */
    panel?: ReactNode;
};
export type ChoiceListTextItem = {
    kind: 'text';
    id: string;
    shortcut?: number | string;
    label: string;
    placeholder?: string;
    showDivider?: boolean;
    value: string;
    onChange: (value: string) => void;
    onCommit?: (value: string) => void;
    selected?: boolean;
};
export type ChoiceListItem = ChoiceListPresetItem | ChoiceListExpandableItem | ChoiceListTextItem;
export type ChoiceOptionsListProps = {
    items: ChoiceListItem[];
    labelledBy?: string;
    describedBy?: string;
    legend?: ReactNode;
    /** Set false when this list sits inside a parent `fieldset`. */
    composeFieldset?: boolean;
    /**
     * Single-select mode: preset rows form a radio group (one tab stop, arrow keys move and select)
     * and show a tick on the selected row. Expandable rows are not used in this mode.
     */
    selectable?: boolean;
    /** Pressing 1–9 while focus is inside the list picks the row with that shortcut. */
    numberShortcuts?: boolean;
    required?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    /**
     * Rows reach 8px past the content edge on both sides, so badges line up with the heading
     * (Figma: the expanded row's fill starts 8px left of the text column). Default true.
     */
    bleed?: boolean;
    /** Show a chevron on rows that are not selected. Default true. */
    chevrons?: boolean;
    /** neutral-700 row labels instead of the foreground colour. */
    subdued?: boolean;
    className?: string;
    error?: ReactNode;
};
/**
 * Numbered option rows: presets, rows that expand a panel, and a free-text "Other" row.
 * A layout part for organisms (SingleSelect, MultiSelect, DateRange, ConnectionForm); rows can hold
 * panels, which are not JSON, so it is composed in code rather than rendered from JSON.
 */
export declare function ChoiceOptionsList({ items, labelledBy, describedBy, legend, composeFieldset, selectable, numberShortcuts, required, disabled, readOnly, bleed, chevrons, subdued, className, error, }: ChoiceOptionsListProps): import("react").JSX.Element;
export declare namespace ChoiceOptionsList {
    var displayName: string;
}
//# sourceMappingURL=ChoiceOptionsList.d.ts.map