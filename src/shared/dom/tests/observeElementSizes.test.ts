import { afterEach, expect, it, vi } from "vitest";
import { observeElementSizes } from "../observeElementSizes";

afterEach(() => vi.unstubAllGlobals());

function entry(target: Element, width: number, height: number): ResizeObserverEntry {
  return {
    target,
    contentRect: new DOMRect(0, 0, width, height),
    borderBoxSize: [{ inlineSize: width + 2, blockSize: height + 2 }],
    contentBoxSize: [],
    devicePixelContentBoxSize: [],
  };
}

it("measures outer heights before scroll and only writes changed dimensions on resize", () => {
  let notify: ResizeObserverCallback = vi.fn();
  const observer = { observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn() };
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: ResizeObserverCallback) {
        notify = callback;
        return observer;
      }
    },
  );
  const host = document.createElement("div");
  const header = document.createElement("header");
  const name = document.createElement("span");
  const read = vi
    .spyOn(header, "getBoundingClientRect")
    .mockReturnValue(new DOMRect(0, 0, 400, 88));
  const write = vi.spyOn(host.style, "setProperty");
  const cleanup = observeElementSizes(host, [
    { element: header, property: "--height", measure: "borderHeight" },
    { element: name, property: "--width", measure: "contentWidth" },
  ]);
  expect(write.mock.calls).toEqual([["--height", "88px"]]);
  expect(observer.observe).toHaveBeenCalledWith(header, { box: "border-box" });
  expect(observer.observe).toHaveBeenCalledWith(name, { box: "content-box" });

  notify([entry(header, 400, 86), entry(name, 93.5, 24)], observer);
  notify([entry(header, 320, 112.25)], observer);
  expect(write.mock.calls).toEqual([
    ["--height", "88px"],
    ["--width", "93.5px"],
    ["--height", "114.25px"],
  ]);
  expect(read).toHaveBeenCalledTimes(1);
  cleanup();
  expect(observer.disconnect).toHaveBeenCalledOnce();
  expect(host.style.getPropertyValue("--height")).toBe("");
  expect(host.style.getPropertyValue("--width")).toBe("");
});

it("preserves initial heights and leaves width to CSS without ResizeObserver", () => {
  vi.stubGlobal("ResizeObserver", undefined);
  const host = document.createElement("div");
  const footer = document.createElement("footer");
  vi.spyOn(footer, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 400, 210));
  const cleanup = observeElementSizes(host, [
    { element: footer, property: "--height", measure: "borderHeight" },
    { element: document.createElement("span"), property: "--width", measure: "contentWidth" },
  ]);
  expect(host.style.getPropertyValue("--height")).toBe("210px");
  expect(host.style.getPropertyValue("--width")).toBe("");
  cleanup();
  expect(host.style.getPropertyValue("--height")).toBe("");
});
