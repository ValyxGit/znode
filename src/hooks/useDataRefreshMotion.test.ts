import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  previous: undefined as unknown,
  cleanup: undefined as (() => void) | undefined,
  reveal: vi.fn(() => vi.fn()),
}));
vi.mock("react", () => ({
  useRef: (value: unknown) => {
    mocks.previous ??= { current: value };
    return mocks.previous;
  },
  useLayoutEffect: (effect: () => (() => void) | undefined) => {
    mocks.cleanup?.();
    mocks.cleanup = effect();
  },
}));
vi.mock("../lib/contentReveal", () => ({ revealContent: mocks.reveal }));
import { useDataRefreshMotion } from "./useDataRefreshMotion";
const target = { current: {} as HTMLElement };
beforeEach(() => {
  mocks.previous = undefined;
  mocks.cleanup = undefined;
  mocks.reveal.mockClear();
});
describe("data refresh reveal lifecycle", () => {
  it("keeps initial, synchronous and pending updates still", () => {
    useDataRefreshMotion(target, false, [1]);
    useDataRefreshMotion(target, false, [2]);
    useDataRefreshMotion(target, true, [2]);
    expect(mocks.reveal).not.toHaveBeenCalled();
  });
  it("reveals changed committed data once after a request", () => {
    const old = [1],
      next = [2];
    useDataRefreshMotion(target, false, old);
    useDataRefreshMotion(target, true, old);
    useDataRefreshMotion(target, false, next);
    expect(mocks.reveal).toHaveBeenCalledExactlyOnceWith(target.current, "table");
    useDataRefreshMotion(target, false, next);
    expect(mocks.reveal).toHaveBeenCalledOnce();
  });
  it("does not signal success for unchanged, cancelled or failed refreshes", () => {
    const old = [1];
    useDataRefreshMotion(target, true, old);
    useDataRefreshMotion(target, false, old);
    useDataRefreshMotion(target, true, old);
    useDataRefreshMotion(target, false, [2], "Failed");
    expect(mocks.reveal).not.toHaveBeenCalled();
  });
  it("cancels an unfinished reveal when another request starts", () => {
    const old = [1],
      next = [2];
    useDataRefreshMotion(target, true, old);
    useDataRefreshMotion(target, false, next);
    const cleanup = mocks.reveal.mock.results[0].value;
    useDataRefreshMotion(target, true, next);
    expect(cleanup).toHaveBeenCalledOnce();
  });
});
