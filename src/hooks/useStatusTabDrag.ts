import { useEffect, useRef, useState, type PointerEvent } from "react";

interface TabDrag<T extends string> {
  value: T;
  x: number;
  y: number;
  width: number;
  height: number;
  offsetX: number;
  offsetY: number;
  before: T | null;
  position: number;
  valid: boolean;
}

/** Pointer-driven tab preview avoids the browser's translucent native drag image. */
export function useStatusTabDrag<T extends string>(
  scope: string | undefined,
  enabled: boolean,
  order: readonly T[],
  commit: (from: T, position: number) => void,
) {
  const candidate = useRef<{
    value: T;
    pointerId: number;
    x: number;
    y: number;
    rect: DOMRect;
  } | null>(null);
  const currentDrag = useRef<TabDrag<T> | null>(null);
  const [drag, setDrag] = useState<TabDrag<T> | null>(null);
  const suppressUntil = useRef(0);

  const cancel = () => {
    if (currentDrag.current) suppressUntil.current = Date.now() + 250;
    candidate.current = null;
    currentDrag.current = null;
    setDrag(null);
  };

  useEffect(() => {
    candidate.current = null;
    currentDrag.current = null;
    setDrag(null);
  }, [scope, enabled]);

  const begin = (event: PointerEvent<HTMLButtonElement>, value: T) => {
    if (!enabled || event.button !== 0 || !event.isPrimary) return;
    candidate.current = {
      value,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      rect: event.currentTarget.getBoundingClientRect(),
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const move = (event: PointerEvent<HTMLButtonElement>) => {
    const start = candidate.current;
    if (!enabled || !start || start.pointerId !== event.pointerId) return;
    const dx = Math.abs(event.clientX - start.x);
    const dy = Math.abs(event.clientY - start.y);
    if (!currentDrag.current && (dx < 6 || dx < dy)) return;
    event.preventDefault();
    const strip = event.currentTarget.closest<HTMLElement>('[role="tablist"]');
    if (!strip) return;
    const rect = strip.getBoundingClientRect();
    if (event.clientX < rect.left + 24) strip.scrollLeft -= 12;
    else if (event.clientX > rect.right - 24) strip.scrollLeft += 12;
    const remaining = order.filter((value) => value !== start.value);
    const buttons = Array.from(strip.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const before =
      remaining.find((value) => {
        const button = buttons.find((item) => item.dataset.tabValue === value);
        if (!button) return false;
        const bounds = button.getBoundingClientRect();
        return event.clientX < bounds.left + bounds.width / 2;
      }) ?? null;
    const next: TabDrag<T> = {
      value: start.value,
      x: event.clientX,
      y: event.clientY,
      width: start.rect.width,
      height: start.rect.height,
      offsetX: start.x - start.rect.left,
      offsetY: start.y - start.rect.top,
      before,
      position: before === null ? remaining.length : remaining.indexOf(before),
      valid:
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top - 8 &&
        event.clientY <= rect.bottom + 8,
    };
    currentDrag.current = next;
    setDrag(next);
  };

  const end = (event: PointerEvent<HTMLButtonElement>) => {
    const active = currentDrag.current;
    if (active && candidate.current?.pointerId === event.pointerId) {
      event.preventDefault();
      if (active.valid) commit(active.value, active.position);
      const button = event.currentTarget;
      requestAnimationFrame(() => {
        if (button.isConnected) button.focus();
      });
    }
    cancel();
  };

  return {
    drag,
    begin,
    move,
    end,
    cancel,
    suppressClick: (detail: number) => detail > 0 && Date.now() < suppressUntil.current,
  };
}
