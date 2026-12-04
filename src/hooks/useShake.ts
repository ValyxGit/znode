import { useCallback, useRef, type RefObject } from 'react';
import { prefersReducedMotion } from '../lib/motion';

/**
 * useShake — imperatively trigger an error-shake animation on an element.
 *
 * Returns a `[ref, shake]` tuple. Attach `ref` to any element and call
 * `shake()` from a submit/validation handler when the field or button
 * should signal rejection.
 *
 * Implementation: toggles the `.animate-shake` class (defined in
 * `theme.css`) and removes it after the animation ends so it can be
 * triggered repeatedly.
 *
 * Usage:
 *   const [ref, shake] = useShake<HTMLDivElement>();
 *   <div ref={ref}><Button onClick={() => { if (invalid) shake(); }}>Save</Button></div>
 */
export function useShake<T extends HTMLElement = HTMLElement>(): [RefObject<T | null>, () => void] {
  const ref = useRef<T | null>(null);

  const shake = useCallback(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    el.classList.remove('animate-shake');
    void el.offsetWidth;
    el.classList.add('animate-shake');
    const onEnd = () => {
      el.classList.remove('animate-shake');
      el.removeEventListener('animationend', onEnd);
    };
    el.addEventListener('animationend', onEnd);
  }, []);

  return [ref, shake];
}
