/** Retain the last live render, including its record props, until the panel exits. */
export interface PanelPresenceState<T> {
  child: T | null;
  open: boolean;
  cycle: number;
}

export function syncPanelPresence<T>(
  state: PanelPresenceState<T>,
  child: T | null,
): PanelPresenceState<T> {
  if (child === null) return state.open ? { ...state, open: false } : state;
  if (state.open && state.child === child) return state;
  return { child, open: true, cycle: state.open ? state.cycle : state.cycle + 1 };
}

export function finishPanelExit<T>(
  state: PanelPresenceState<T>,
  cycle: number,
): PanelPresenceState<T> {
  // An interrupted exit must never remove a newly opened form.
  return !state.open && state.cycle === cycle ? { ...state, child: null } : state;
}
