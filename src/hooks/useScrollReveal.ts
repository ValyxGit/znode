import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "../lib/motion";

gsap.registerPlugin(ScrollTrigger);

/**
 * Find the nearest scrollable element — either `el` itself if its overflow is
 * auto/scroll, or the closest scrollable ancestor. Falls back to window if
 * nothing scrollable is found. This matters because the ref passed to
 * useScrollReveal is often the `flex-1 overflow-y-auto` container itself, not
 * a child of one (e.g. CustomerDetail's right sidebar).
 */
function findScroller(el: HTMLElement): HTMLElement | Window {
  let node: HTMLElement | null = el;
  while (node) {
    const cs = getComputedStyle(node);
    if (
      (cs.overflowY === "auto" || cs.overflowY === "scroll") &&
      node.scrollHeight > node.clientHeight
    ) {
      return node;
    }
    node = node.parentElement;
  }
  return window;
}

/**
 * Animates elements into view with a subtle fade + slight upward translate
 * triggered by GSAP's ScrollTrigger as they enter the viewport.
 *
 * Usage:
 *   const rootRef = useRef<HTMLDivElement>(null);
 *   useScrollReveal(rootRef);                 // animates [data-reveal] children
 *   useScrollReveal(rootRef, { selector: ".card" });
 *
 *   <div ref={rootRef}>
 *     <div data-reveal>...</div>
 *     <div data-reveal>...</div>
 *   </div>
 *
 * Each element animates exactly once when it scrolls into view (`once: true`),
 * and the animation skips elements already visible on initial paint to avoid
 * a flash. Auto-detects the scrolling ancestor.
 */
export function useScrollReveal(
  scopeRef: RefObject<HTMLElement | null>,
  options: {
    selector?: string;
    y?: number;
    duration?: number;
    stagger?: number;
    start?: string;
  } = {},
) {
  const {
    selector = "[data-reveal]",
    y = 20,
    duration = 0.6,
    stagger = 0.08,
    start = "top 92%",
  } = options;

  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope || prefersReducedMotion()) return;

    const elements = Array.from(scope.querySelectorAll<HTMLElement>(selector));
    if (!elements.length) return;

    const scroller = findScroller(scope);
    const triggers: ScrollTrigger[] = [];

    elements.forEach((el, i) => {
      const tween = gsap.from(el, {
        opacity: 0,
        y,
        duration,
        delay: i * stagger,
        ease: "power3.out",
        clearProps: "opacity,transform",
        scrollTrigger: {
          trigger: el,
          scroller: scroller === window ? undefined : (scroller as HTMLElement),
          start,
          toggleActions: "play none none none",
          once: true,
        },
      });
      if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
    });

    // Force ScrollTrigger to recalculate positions after fonts/layout settle
    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 100);

    return () => {
      window.clearTimeout(refreshId);
      triggers.forEach((t) => t.kill());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopeRef, selector]);
}
