import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

import { isDiscreteVerticalWheel, wheelDestination, wheelPixels } from "../lib/smoothWheelScroll";

gsap.registerPlugin(useGSAP, ScrollToPlugin);

const NATIVE_REGION =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"]), canvas, [data-smooth-scroll="off"], [data-agentation]';
const SCROLL_KEYS = new Set([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  " ",
  "Tab",
]);

/** Ease coarse wheel steps without transforming the app or replacing native scrollports. */
export function useSmoothWheelScroll(screen: string, workspace: string) {
  useGSAP(
    () => {
      const media = matchMedia("(prefers-reduced-motion: reduce)");
      let active: { element: HTMLElement; target: number; tween: gsap.core.Tween } | null = null;
      let lastWheel = -Infinity;
      let nativeSequence = false;
      const stop = () => {
        active?.tween.kill();
        active = null;
      };
      const onWheel = (event: WheelEvent) => {
        const now = performance.now();
        if (now - lastWheel > 200) nativeSequence = false;
        lastWheel = now;
        const target = event.target instanceof Element ? event.target : null;
        const discrete = isDiscreteVerticalWheel(event);
        if (!discrete) nativeSequence = true;
        if (
          media.matches ||
          document.hidden ||
          event.defaultPrevented ||
          !event.cancelable ||
          !target ||
          target.closest(NATIVE_REGION) ||
          nativeSequence
        ) {
          stop();
          return;
        }

        // Only actual overflow scrollports participate; no cached DOM inventory to go stale.
        let element = target instanceof HTMLElement ? target : target.parentElement;
        while (element && element !== document.body) {
          const style = getComputedStyle(element);
          const max = Math.max(0, element.scrollHeight - element.clientHeight);
          if (/^(auto|scroll)$/.test(style.overflowY) && max > 0) {
            const delta = wheelPixels(
              event.deltaY,
              event.deltaMode,
              Number.parseFloat(style.lineHeight) || 20,
              element.clientHeight,
            );
            const current = element.scrollTop;
            const canMove = delta > 0 ? current < max - 0.5 : current > 0.5;
            if (canMove) {
              const pending = active?.element === element ? active.target : current;
              const destination = wheelDestination(current, pending, delta, max);
              event.preventDefault();
              if (active?.element === element && destination === active.target) return;
              stop();
              const scroller = element;
              const tween = gsap.to(scroller, {
                duration: 0.22,
                ease: "power2.out",
                scrollTo: { y: destination, autoKill: true, onAutoKill: stop },
                onUpdate: () => {
                  if (
                    !scroller.isConnected ||
                    scroller.scrollHeight - scroller.clientHeight < destination
                  )
                    stop();
                },
                onComplete: () => {
                  active = null;
                },
              });
              active = { element: scroller, target: destination, tween };
              return;
            }
          }
          if (
            /^(auto|scroll)$/.test(style.overflowY) &&
            /^(contain|none)$/.test(style.overscrollBehaviorY)
          )
            break;
          // A modal's exhausted scroller must never redirect a gesture into the app behind it.
          if (element.getAttribute("aria-modal") === "true") break;
          element = element.parentElement;
        }
        stop();
      };
      const onKey = (event: KeyboardEvent) => {
        if (SCROLL_KEYS.has(event.key)) stop();
      };
      document.addEventListener("wheel", onWheel, { passive: false });
      document.addEventListener("pointerdown", stop, true);
      document.addEventListener("touchstart", stop, { passive: true, capture: true });
      document.addEventListener("keydown", onKey, true);
      document.addEventListener("focusin", stop, true);
      document.addEventListener("visibilitychange", stop);
      media.addEventListener("change", stop);
      return () => {
        stop();
        document.removeEventListener("wheel", onWheel);
        document.removeEventListener("pointerdown", stop, true);
        document.removeEventListener("touchstart", stop, true);
        document.removeEventListener("keydown", onKey, true);
        document.removeEventListener("focusin", stop, true);
        document.removeEventListener("visibilitychange", stop);
        media.removeEventListener("change", stop);
      };
    },
    { dependencies: [screen, workspace], revertOnUpdate: true },
  );
}
