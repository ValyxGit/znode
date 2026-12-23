import { expect, waitFor } from 'storybook/test';

const KEY_CODES = { ArrowRight: 39, ArrowDown: 40, ArrowUp: 38, Enter: 13, Delete: 46, ' ': 32, x: 88 };

/**
 * Works a Spreadsheet's grid in a story. Univer draws it on a canvas, so there are no cells to query: these click by
 * position (Figma's row heights) and the stories read the selected cell from the bar above the grid.
 */
export async function spreadsheetGrid(root: ParentNode) {
  // Univer loads on first use: allow for a busy test run.
  const panel = await waitFor(
    () => {
      const element = root.querySelector<HTMLElement>('[role="tabpanel"][aria-busy="false"]');
      if (!element) throw new Error('The grid is not drawn yet.');
      return element;
    },
    { timeout: 15_000 },
  );
  const canvas = panel.querySelector<HTMLElement>('canvas[id^="univer-sheet-main-canvas"]');
  if (!canvas) throw new Error('The grid has no canvas.');

  /** Clicks `x` pixels from the grid's left edge, on the row shown at `row` (1 is the pinned first row). */
  const click = (x: number, row: number, keys: { shiftKey?: boolean } = {}) => {
    const box = canvas.getBoundingClientRect();
    const top = row === 1 ? 28 + 16 : 28 + 32 + (row - 2) * 33 + 16;
    const at = { clientX: box.left + x, clientY: box.top + top, bubbles: true, cancelable: true, button: 0, ...keys };
    const pointer = { ...at, pointerId: 1, pointerType: 'mouse', isPrimary: true };
    canvas.dispatchEvent(new PointerEvent('pointermove', pointer));
    canvas.dispatchEvent(new PointerEvent('pointerdown', { ...pointer, buttons: 1 }));
    canvas.dispatchEvent(new PointerEvent('pointerup', pointer));
    canvas.dispatchEvent(new MouseEvent('click', at));
  };

  /**
   * Presses keys in the grid, one after another. Univer reads `keyCode`, which `userEvent.keyboard` leaves out.
   * `{ altKey: true }` holds Alt.
   */
  const press = (keys: readonly (keyof typeof KEY_CODES)[], held: { altKey?: boolean } = {}) => {
    const editor = panel.querySelector<HTMLElement>('[contenteditable="true"]');
    editor?.focus();
    for (const key of keys) {
      const keyCode = KEY_CODES[key];
      for (const type of ['keydown', 'keyup']) {
        editor?.dispatchEvent(
          new KeyboardEvent(type, { key, keyCode, which: keyCode, bubbles: true, cancelable: true, ...held }),
        );
      }
    }
  };

  /** Types on the selected cell, one character at a time, as a keyboard would. */
  const type = async (text: string) => {
    const editor = panel.querySelector<HTMLElement>('[contenteditable="true"]');
    if (!editor) return;
    editor.focus();
    for (const data of text) {
      editor.textContent = data; // Univer takes the character from the element, then empties it
      editor.dispatchEvent(new InputEvent('input', { data, inputType: 'insertText', bubbles: true }));
      // The caret moves on after the event, as between two real key presses.
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
  };

  /** Pastes tab-separated text, as Excel copies it, from the selected cell on. */
  const paste = (text: string) => {
    const editor = panel.querySelector<HTMLElement>('[contenteditable="true"]');
    const clipboardData = new DataTransfer();
    clipboardData.setData('text/plain', text);
    editor?.focus();
    editor?.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }));
  };

  return {
    panel,
    press,
    type,
    paste,
    /** Opens the sort and filter panel of the selected cell's column. */
    openSortAndFilter: () => press(['ArrowDown'], { altKey: true }),
    /** Clicks the first column's cell in a row. */
    clickRow: (row: number) => click(120, row),
    /** Clicks a row's number, which ticks it when rows can be selected. */
    clickRowNumber: (row: number, keys?: { shiftKey?: boolean }) => click(20, row, keys),
    expectCell: (address: string) =>
      waitFor(() =>
        expect(root.querySelector('output[aria-label="Selected cell"]')).toHaveTextContent(
          new RegExp(`^${address}\\b`),
        ),
      ),
  };
}

/** The tick box of a value in the open sort and filter panel. */
export function filterValue(root: ParentNode, value: string) {
  const label = [...root.querySelectorAll('span, div')].find(
    (item) => !item.children.length && item.textContent === value,
  );
  for (let row = label?.parentElement; row; row = row.parentElement) {
    const box = row.querySelector<HTMLInputElement>('input[type="checkbox"]');
    if (box) return box;
  }
  throw new Error(`The filter has no value "${value}".`);
}
