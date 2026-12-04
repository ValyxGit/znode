import { useEffect, useRef, useState } from 'react';

/**
 * useTrackNewItems — track which list items have been added since the
 * previous render. Pair with the `animate-row-enter` CSS class to make
 * new rows slide in.
 *
 * The hook seeds with the *initial* set so the first paint doesn't flag
 * everything as "new" (the screen entrance already handles that). After
 * that, every render compares the current set of IDs against the
 * previous and emits whatever IDs weren't present before.
 *
 * Usage:
 *   const newIds = useTrackNewItems(rows, (r) => r.id);
 *   rows.map(r => (
 *     <tr key={r.id} className={newIds.has(r.id) ? "animate-row-enter" : undefined}>
 *       ...
 *     </tr>
 *   ));
 *
 * Animation only fires once per ID — once a row is no longer "new", the
 * class is dropped on the next render.
 */
export function useTrackNewItems<T>(items: readonly T[], getId: (item: T) => string): Set<string> {
  const seenRef = useRef<Set<string> | null>(null);
  const [newIds, setNewIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const currentIds = items.map(getId);

    if (seenRef.current === null) {
      seenRef.current = new Set(currentIds);
      return;
    }

    const fresh = new Set<string>();
    for (const id of currentIds) {
      if (!seenRef.current.has(id)) fresh.add(id);
    }

    if (fresh.size > 0) {
      setNewIds(fresh);
      const t = window.setTimeout(() => setNewIds(new Set()), 320);
      const merged = new Set(seenRef.current);
      for (const id of fresh) merged.add(id);
      seenRef.current = merged;
      return () => window.clearTimeout(t);
    }

    seenRef.current = new Set(currentIds);
  }, [items, getId]);

  return newIds;
}
