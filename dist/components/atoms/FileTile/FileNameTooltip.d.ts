import { type ReactElement, type RefObject } from 'react';
/** "Customer ledger Q2.xlsx" → ["Customer ledger Q2", ".xlsx"]. A name without a short extension stays whole. */
export declare function splitFileName(name: string): [stem: string, extension: string];
type FileNameTextProps = {
    name: string;
    /** The part that is cut, measured to know whether the name is shown in full. */
    stemRef: RefObject<HTMLSpanElement>;
    className?: string;
};
/** The name on one line, cut before its extension: "Customer ledg… .xlsx". Screen readers get the whole name. */
export declare function FileNameText({ name, stemRef, className }: FileNameTextProps): import("react").JSX.Element;
type FileNameTooltipProps = {
    name: string;
    stemRef: RefObject<HTMLSpanElement>;
    /** The whole tile, so focusing one of its controls shows the name too. */
    children: ReactElement;
};
/** Shows the full name on hover or keyboard focus, only while the name is cut. */
export declare function FileNameTooltip({ name, stemRef, children }: FileNameTooltipProps): import("react").JSX.Element;
export {};
//# sourceMappingURL=FileNameTooltip.d.ts.map