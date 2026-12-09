import type { KeyboardEvent } from 'react';

const RADIO = '[role="radio"]:not(:disabled)';

/** Radio-group keyboard pattern: arrow keys move focus to the next/previous radio and select it. */
export function moveRadioSelection(event: KeyboardEvent<HTMLElement>) {
  const step = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[event.key];
  if (!step || !(event.target instanceof HTMLElement) || !event.target.matches(RADIO)) return;
  const group = event.target.closest('[role="radiogroup"]') ?? event.currentTarget;
  const radios = [...group.querySelectorAll<HTMLElement>(RADIO)];
  const next = radios[(radios.indexOf(event.target) + step + radios.length) % radios.length];
  if (!next) return;
  event.preventDefault();
  next.focus();
  next.click();
}
