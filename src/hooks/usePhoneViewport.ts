import { useSyncExternalStore } from "react";

/** Keep the 680px desktop canvas; short touch viewports also cover rotated phones. */
export const PHONE_VIEWPORT_QUERY = "(max-width: 679px), (max-height: 479px) and (pointer: coarse)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(PHONE_VIEWPORT_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function usePhoneViewport() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(PHONE_VIEWPORT_QUERY).matches,
    () => false,
  );
}
