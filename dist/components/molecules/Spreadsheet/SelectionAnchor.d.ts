import type { Grid } from './univerGrid';
/**
 * An empty element that stays beside the selected cells, for the host to put its own composer in (it finds it by `id`,
 * from the `select` event). It follows the cells as the grid scrolls, and hides while they are out of view or the filter menu is open. Its parent
 * is the grid's positioned element, so Tab goes from the cells to what the host put here; the host can focus the
 * element itself when that closes.
 */
export declare function SelectionAnchor({ id, grid, selection }: {
    id: string;
    grid: Grid;
    selection: string;
}): import("react").JSX.Element;
//# sourceMappingURL=SelectionAnchor.d.ts.map