import { useCallback, useLayoutEffect, useRef } from 'react';
import type { Grid } from './univerGrid';

const GAP = 4;
const EDGE = 8;

/**
 * An empty element that stays beside the selected cells, for the host to put its own composer in (it finds it by `id`,
 * from the `select` event). It follows the cells as the grid scrolls, and hides while they are out of view or the filter menu is open. Its parent
 * is the grid's positioned element, so Tab goes from the cells to what the host put here; the host can focus the
 * element itself when that closes.
 */
export function SelectionAnchor({ id, grid, selection }: { id: string; grid: Grid; selection: string }) {
  const anchor = useRef<HTMLDivElement>(null);

  /** Under the selection; above it when there is no room; over it when there is room for neither. */
  const place = useCallback(() => {
    const element = anchor.current;
    const area = element?.parentElement;
    if (!element || !area) return;
    const cells = grid.selectionBox();
    element.style.visibility = cells ? 'visible' : 'hidden';
    if (!cells) return;
    const lowest = area.clientHeight - element.offsetHeight - EDGE;
    const under = cells.bottom + GAP;
    const over = cells.top - GAP - element.offsetHeight;
    const top = under <= lowest ? under : over >= EDGE ? over : lowest;
    const furthest = area.clientWidth - element.offsetWidth - EDGE;
    element.style.top = `${Math.max(EDGE, top)}px`;
    element.style.left = `${Math.max(EDGE, Math.min(cells.left, furthest))}px`;
  }, [grid]);

  useLayoutEffect(() => {
    if (!selection) return;
    place();
    const stopFollowing = grid.onBoxChange(place);
    // The grid's area is resized with the panel, and what the host puts here grows with its text.
    const size = new ResizeObserver(place);
    if (anchor.current) size.observe(anchor.current);
    if (anchor.current?.parentElement) size.observe(anchor.current.parentElement);
    return () => {
      stopFollowing();
      size.disconnect();
    };
  }, [grid, place, selection]);

  return (
    <div
      ref={anchor}
      id={id}
      data-slot="spreadsheet-selection"
      role="group"
      aria-label="Selected cells"
      tabIndex={-1}
      className="absolute z-10 w-96 max-w-[calc(100%-1rem)] outline-none"
      // Out of the way until there is a selection; `place` then shows it.
      style={{ visibility: 'hidden' }}
    />
  );
}
