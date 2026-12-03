import { useEffect, useState } from "react";

/**
 * Keeps a component mounted for `closeMs` after `open` flips to false so its
 * exit transition (data-open="false", .is-closing, etc.) can play before the
 * element is torn down. Companion to the transitions.dev recipes.
 *
 * Returns `visible` — flips to `true` on the tick AFTER mount, so the CSS
 * transition triggers from the closed state to the open state instead of
 * skipping straight to open.
 */
export function useDeferredUnmount(open: boolean, closeMs: number) {
  const [rendered, setRendered] = useState(open);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (open) {
      setRendered(true);
      // setTimeout(0) instead of requestAnimationFrame: rAF is throttled when
      // the tab is backgrounded, which would leave the element stuck in its
      // closed state. A macrotask fires past the current render cycle so the
      // element still paints closed → transitions to open.
      const t = setTimeout(() => setVisible(true), 16);
      return () => clearTimeout(t);
    }
    setVisible(false);
    const t = setTimeout(() => setRendered(false), closeMs);
    return () => clearTimeout(t);
  }, [open, closeMs]);

  return { rendered, visible };
}
