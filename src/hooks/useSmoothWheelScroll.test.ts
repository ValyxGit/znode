import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  setup: null as null | (() => () => void),
  to: vi.fn(),
  time: 0,
}));
vi.mock("@gsap/react", () => ({
  useGSAP: (setup: () => () => void) => {
    mocks.setup = setup;
  },
}));
vi.mock("gsap", () => ({ default: { registerPlugin: vi.fn(), to: mocks.to } }));
vi.mock("gsap/ScrollToPlugin", () => ({ ScrollToPlugin: {} }));
import { useSmoothWheelScroll } from "./useSmoothWheelScroll";

class ScrollElement {
  parentElement: ScrollElement | null = null;
  scrollTop = 0;
  scrollHeight = 1000;
  clientHeight = 400;
  isConnected = true;
  native = false;
  modal = false;
  style = { overflowY: "auto", overscrollBehaviorY: "auto", lineHeight: "20px" };
  closest() {
    return this.native ? this : null;
  }
  getAttribute(name: string) {
    return name === "aria-modal" && this.modal ? "true" : null;
  }
}
let doc: EventTarget & { hidden: boolean; body: ScrollElement };
let media: EventTarget & { matches: boolean };
let cleanup: () => void;
let killed: ReturnType<typeof vi.fn>;
const wheel = (element: ScrollElement, patch: Record<string, unknown> = {}) => {
  mocks.time += 16;
  const e = new Event("wheel", { cancelable: true });
  Object.defineProperty(e, "target", { value: element });
  Object.assign(e, {
    deltaX: 0,
    deltaY: 100,
    deltaMode: 0,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    metaKey: false,
    ...patch,
  });
  doc.dispatchEvent(e);
  return e;
};
beforeEach(() => {
  mocks.time = 0;
  doc = Object.assign(new EventTarget(), { hidden: false, body: new ScrollElement() });
  media = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal("document", doc);
  vi.stubGlobal("Element", ScrollElement);
  vi.stubGlobal("HTMLElement", ScrollElement);
  vi.stubGlobal("matchMedia", () => media);
  vi.stubGlobal("getComputedStyle", (el: ScrollElement) => el.style);
  vi.stubGlobal("performance", { now: () => mocks.time });
  killed = vi.fn();
  mocks.to.mockReset().mockReturnValue({ kill: killed });
  useSmoothWheelScroll("integration", "fynd");
  cleanup = mocks.setup!();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("delegated smooth wheel controller", () => {
  it("eases actual scroll positions with GSAP and accumulates without queueing", () => {
    const el = new ScrollElement();
    expect(wheel(el).defaultPrevented).toBe(true);
    expect(mocks.to.mock.calls[0][0]).toBe(el);
    expect(mocks.to.mock.calls[0][1]).toMatchObject({
      duration: 0.22,
      scrollTo: { y: 100, autoKill: true },
    });
    el.scrollTop = 40;
    wheel(el);
    expect(killed).toHaveBeenCalledOnce();
    expect(mocks.to.mock.calls[1][1].scrollTo.y).toBe(200);
    el.scrollTop = 60;
    wheel(el, { deltaY: -40 });
    expect(mocks.to.mock.calls[2][1].scrollTo.y).toBe(20);
  });
  it("uses the nearest movable scroller and honors contained empty and exhausted lists", () => {
    const child = new ScrollElement(),
      parent = new ScrollElement();
    child.parentElement = parent;
    child.scrollTop = 600;
    wheel(child);
    expect(mocks.to.mock.calls[0][0]).toBe(parent);
    mocks.to.mockClear();
    child.style.overscrollBehaviorY = "contain";
    expect(wheel(child).defaultPrevented).toBe(false);
    expect(mocks.to).not.toHaveBeenCalled();
    child.scrollHeight = child.clientHeight;
    wheel(child);
    expect(mocks.to).not.toHaveBeenCalled();
  });
  it("finishes a nested scroll before handing subsequent movement to its parent", () => {
    const child = new ScrollElement();
    child.parentElement = new ScrollElement();
    child.scrollTop = 550;
    wheel(child);
    child.scrollTop = 580;
    wheel(child);
    expect(mocks.to).toHaveBeenCalledOnce();
    child.scrollTop = 600;
    wheel(child);
    expect(mocks.to.mock.calls[1][0]).toBe(child.parentElement);
  });
  it("keeps fine-wheel momentum, controls, modified gestures and reduced motion native", () => {
    const el = new ScrollElement();
    wheel(el, { deltaY: 1.5 });
    expect(wheel(el).defaultPrevented).toBe(false);
    mocks.time += 201;
    el.native = true;
    expect(wheel(el).defaultPrevented).toBe(false);
    el.native = false;
    media.matches = true;
    expect(wheel(el).defaultPrevented).toBe(false);
    expect(mocks.to).not.toHaveBeenCalled();
  });
  it("interrupts on keyboard and live reduced-motion changes", () => {
    const el = new ScrollElement();
    wheel(el);
    const key = new Event("keydown");
    Object.assign(key, { key: "PageDown" });
    doc.dispatchEvent(key);
    expect(killed).toHaveBeenCalledOnce();
    wheel(el);
    media.matches = true;
    media.dispatchEvent(new Event("change"));
    expect(killed).toHaveBeenCalledTimes(2);
    expect(wheel(el).defaultPrevented).toBe(false);
  });
  it("stops if a scrollport disappears or its bounds shrink mid-animation", () => {
    const el = new ScrollElement();
    wheel(el);
    el.isConnected = false;
    mocks.to.mock.calls[0][1].onUpdate();
    expect(killed).toHaveBeenCalledOnce();
    el.isConnected = true;
    wheel(el);
    el.scrollHeight = el.clientHeight;
    mocks.to.mock.calls[1][1].onUpdate();
    expect(killed).toHaveBeenCalledTimes(2);
  });
  it("cancels on user intent, preference changes, navigation teardown and hidden documents", () => {
    const el = new ScrollElement();
    for (const event of ["pointerdown", "touchstart", "focusin", "visibilitychange"]) {
      wheel(el);
      doc.dispatchEvent(new Event(event));
    }
    wheel(el);
    media.dispatchEvent(new Event("change"));
    wheel(el);
    cleanup();
    expect(killed).toHaveBeenCalledTimes(6);
    const calls = mocks.to.mock.calls.length;
    wheel(el);
    expect(mocks.to).toHaveBeenCalledTimes(calls);
  });
});
