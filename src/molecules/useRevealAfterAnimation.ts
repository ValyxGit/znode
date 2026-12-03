import { useEffect, useRef } from "react";

export function useRevealAfterAnimation<T extends HTMLElement>(
  onReveal?: () => void,
  content?: string,
) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (!onReveal) return;
    let current = true;
    const animations = ref.current?.getAnimations() ?? [];
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (current) onReveal();
    });
    return () => {
      current = false;
    };
  }, [onReveal, content]);
  return ref;
}
