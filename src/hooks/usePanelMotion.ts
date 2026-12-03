import { useLayoutEffect, useRef, type RefObject } from "react";
import gsap from "gsap";

/** Custom panel presence only. Radix surfaces keep their own CSS lifecycle. */
export function usePanelMotion(
  panel: RefObject<HTMLDivElement>,
  backdrop: RefObject<HTMLDivElement>,
  open: boolean,
  onExitComplete: () => void,
) {
  const initialized = useRef(false);
  useLayoutEffect(() => {
    const node = panel.current;
    if (!node) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const tokens = getComputedStyle(document.documentElement);
    const seconds = (name: string, fallback: number) => {
      const value = tokens.getPropertyValue(name).trim();
      const number = Number.parseFloat(value);
      return Number.isFinite(number) ? number / (value.endsWith("ms") ? 1000 : 1) : fallback;
    };
    const distance = Number.parseFloat(tokens.getPropertyValue("--drawer-translate-x")) || 40;
    let tween: gsap.core.Tween | undefined;
    let scrim: gsap.core.Tween | undefined;
    const animate = () => {
      tween?.kill();
      scrim?.kill();
      if (!initialized.current) {
        gsap.set(node, { x: query.matches ? 0 : distance, opacity: 0 });
        if (backdrop.current) gsap.set(backdrop.current, { opacity: 0 });
        initialized.current = true;
      }
      node.toggleAttribute("inert", !open);
      tween = gsap.to(node, {
        x: open || query.matches ? 0 : distance,
        opacity: open ? 1 : 0,
        duration: query.matches
          ? 0
          : seconds(open ? "--duration-medium" : "--duration-fast", open ? 0.35 : 0.25),
        ease: "power3.out",
        overwrite: true,
        onComplete: () => {
          if (open) gsap.set(node, { clearProps: "transform,opacity" });
          else onExitComplete();
        },
      });
      if (backdrop.current) {
        scrim = gsap.to(backdrop.current, {
          opacity: open ? 1 : 0,
          duration: query.matches ? 0 : seconds("--duration-quick", 0.15),
          ease: "power3.out",
          overwrite: true,
        });
      }
    };
    animate();
    query.addEventListener("change", animate);
    return () => {
      query.removeEventListener("change", animate);
      tween?.kill();
      scrim?.kill();
    };
  }, [panel, backdrop, open, onExitComplete]);
}
