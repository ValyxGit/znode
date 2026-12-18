/** Conversions between the value (HTML with `{{name}}` variables) and what the editor loads. */
type Named = {
    value: string;
    label: string;
};
export declare function escapeHtml(text: string): string;
/** Plain text from JSON (no editor tags) becomes paragraphs: a blank line splits them, a single newline is a line break. */
export declare function textToHtml(text: string): string;
/** The value as the editor loads it: known `{{name}}` variables become chip nodes, unknown ones stay as text. */
export declare function toEditorHtml(value: string, variables?: readonly Named[]): string;
/** The editor's HTML as the value: chip nodes go back to `{{name}}`. */
export declare function fromEditorHtml(html: string): string;
/** True when the HTML has no text and no variable. */
export declare function isBlankHtml(html: string): boolean;
/** Replace `{{name}}` with the recipient's values (escaped); names without a value stay as they are. */
export declare function resolveVariables(text: string, values: Readonly<Record<string, string>>, html?: boolean): string;
export {};
//# sourceMappingURL=richTextHtml.d.ts.map