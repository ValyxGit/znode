import '@testing-library/jest-dom';

if (typeof window !== 'undefined') {
  if (!window.ResizeObserver) {
    (window as Record<string, unknown>).ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }

  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = function scrollIntoView() {};
  }

  if (!Element.prototype.animate) {
    Element.prototype.animate = function animate() {
      return {} as Animation;
    };
  }

  if (!window.PointerEvent) {
    class PointerEvent extends MouseEvent {
      constructor(type: string, params: PointerEventInit = {}) {
        super(type, params);
      }
    }
    (window as Record<string, unknown>).PointerEvent = PointerEvent;
  }
}
