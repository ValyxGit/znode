export type ChoiceOptionTextRowProps = {
    shortcut?: number | string;
    /** Accessible name of the input. */
    label: string;
    placeholder?: string;
    maxLength?: number;
    showDivider?: boolean;
    value: string;
    onChange: (value: string) => void;
    /** Enter pressed with non-blank text. */
    onCommit?: (value: string) => void;
    /** Highlights the row when its text is the current answer. */
    selected?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
};
/** The free-text "Other" row of a ChoiceOptionsList: number badge and a bordered 28px input (Figma "Other"). */
export declare function ChoiceOptionTextRow({ shortcut, label, placeholder, maxLength, showDivider, value, onChange, onCommit, selected, disabled, readOnly, }: ChoiceOptionTextRowProps): import("react").JSX.Element;
//# sourceMappingURL=ChoiceOptionTextRow.d.ts.map