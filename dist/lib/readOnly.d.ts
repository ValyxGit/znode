import type { MouseEvent } from 'react';
/**
 * Props that keep a read-only text control from taking focus: it is left out of the Tab order and a click does not
 * focus it, so no caret or focus ring appears on a field the user can't change (e.g. a locked card in the chat).
 * Pair it with a label that names the control by id (`aria-labelledby`), not `<label for>`, which would focus it.
 */
export declare function readOnlyProps(labelledBy: string | undefined): {
    tabIndex: number;
    onMouseDown: (event: MouseEvent) => void;
    'aria-labelledby': string | undefined;
    className: string;
};
//# sourceMappingURL=readOnly.d.ts.map