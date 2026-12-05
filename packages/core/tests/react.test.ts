// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { Duckvatar } from "../src/react.ts";

const pref = Object.assign(new EventTarget(), { matches: false });
const animate = vi.fn((_frames?: unknown, _options?: KeyframeAnimationOptions) => ({
  cancel: vi.fn(),
  finished: new Promise<Animation>(() => {}),
}));

beforeEach(() => {
  Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);
  pref.matches = false;
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => pref),
  );
  Object.defineProperty(SVGElement.prototype, "animate", {
    configurable: true,
    value: animate,
  });
});

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(SVGElement.prototype, "animate");
  document.body.replaceChildren();
});

test("mounts a seeded duck, updates state without replacing SVG, and cleans up on unmount", () => {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);

  act(() => {
    root.render(
      createElement(Duckvatar, {
        seed: "eugene",
        state: "idle",
        size: 80,
        className: "agent-avatar",
      }),
    );
  });

  const wrapper = container.querySelector("span.agent-avatar");
  const svg = container.querySelector("svg");
  expect(wrapper).not.toBeNull();
  expect(svg?.getAttribute("width")).toBe("80");
  expect(svg?.getAttribute("data-state")).toBe("idle");

  act(() => {
    root.render(
      createElement(Duckvatar, {
        seed: "eugene",
        state: "working",
        size: 80,
        className: "agent-avatar",
      }),
    );
  });

  expect(container.querySelector("svg")).toBe(svg);
  expect(svg?.getAttribute("data-state")).toBe("working");

  act(() => {
    root.render(
      createElement(Duckvatar, {
        definition: { body: "mallard", hat: "deerstalker", outfit: "trench", prop: "magnifier" },
        variant: "soft",
        state: "done",
        size: 120,
      }),
    );
  });

  const softSvg = container.querySelector("svg");
  expect(softSvg?.getAttribute("width")).toBe("120");
  expect(softSvg?.getAttribute("data-state")).toBe("done");
  expect(softSvg?.innerHTML).toContain("Gradient");

  act(() => {
    root.unmount();
  });

  expect(container.querySelector("svg")).toBeNull();
});
