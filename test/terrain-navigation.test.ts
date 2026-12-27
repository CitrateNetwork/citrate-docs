import { afterEach, expect, it, vi } from "vitest";
import { animateTerrain } from "@/components/terrain-motion";

// Exercise the real controller in the Node test suite. Supply just the DOM
// operations needed to activate a link and track the lifetime of its overlay.
function mount(navigate: (href: string) => void, frames: boolean) {
  vi.useFakeTimers();
  const assign = vi.fn();
  const overlays = new Set<unknown>();
  const box = () => ({ left: 0, top: 0, width: 40, height: 32 });
  const link = {
    hasAttribute: () => false, getAttribute: () => "/ecosystem?group=Agents",
    getBoundingClientRect: box,
  };
  const element = Object.assign(new EventTarget(), {
    classList: { add() {}, remove() {} }, style: { setProperty() {} },
    querySelectorAll: () => [], querySelector: (): object => element, setAttribute() {},
  });
  const figure = Object.assign(new EventTarget(), element, {
    closest: () => link, getBoundingClientRect: box,
    append: (canvas: unknown) => overlays.add(canvas),
  });
  vi.stubGlobal("document", Object.assign(new EventTarget(), {
    createElement: () => ({
      setAttribute() {}, getContext: () => ({ fillRect() {} }),
      remove() { overlays.delete(this); },
    }),
  }));
  vi.stubGlobal("window", Object.assign(new EventTarget(), { setTimeout, location: { assign } }));
  vi.stubGlobal("getComputedStyle", () => ({ backgroundColor: "white" }));
  vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) =>
    frames ? setTimeout(() => cb(performance.now()), 16) : 0);
  vi.stubGlobal("cancelAnimationFrame", clearTimeout);
  const stop = animateTerrain(figure as unknown as HTMLElement, navigate);
  const click = () => figure.dispatchEvent(Object.assign(new Event("click", { cancelable: true }), { button: 0 }));
  return { click, overlays, assign, stop };
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it.each([true, false])("recovers from a throwing router and permits a retry (frames %s)", frames => {
  const navigate = vi.fn().mockImplementationOnce(() => { throw new Error("Router unavailable"); });
  const { click, overlays, assign, stop } = mount(navigate, frames);
  click();
  expect(overlays.size).toBe(1);
  vi.advanceTimersByTime(750);
  expect(overlays.size).toBe(0);
  expect(assign).toHaveBeenCalledExactlyOnceWith("/ecosystem?group=Agents");
  expect(vi.getTimerCount()).toBe(0);

  // If the browser stayed on the page, the next click must be actionable.
  click();
  vi.advanceTimersByTime(750);
  expect(navigate).toHaveBeenCalledTimes(2);
  expect(assign).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(1200);
  expect(overlays.size).toBe(0);
  stop();
});

it("leaves no recovery timer if navigation unmounts the terrain synchronously", () => {
  const { click, overlays, stop } = mount(() => stop(), true);
  click();
  vi.advanceTimersByTime(750);
  expect(overlays.size).toBe(0);
  expect(vi.getTimerCount()).toBe(0);
});
