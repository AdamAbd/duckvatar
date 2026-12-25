// @vitest-environment happy-dom
import { act, createElement, useImperativeHandle } from "react";
import type { ReactNode, Ref } from "react";
import { createRoot } from "react-dom/client";
import type { NativeSvgHandle, NativeSvgTransformProps } from "react-native-svg";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { evaluateEasing, sampleTrackMotion } from "../src/timeline.ts";

const mockState = vi.hoisted(() => {
  const state = {
    nativePropsCalls: [] as Array<NativeSvgTransformProps>,
    reduceMotionEnabled: false,
    reduceMotionListener: null as ((enabled: boolean) => void) | null,
    removeListener: vi.fn(() => {
      state.reduceMotionListener = null;
    }),
  };
  return state;
});

function MockView({
  children,
  testID,
  accessibilityLabel,
  accessibilityRole,
}: {
  children?: ReactNode;
  testID?: string;
  accessibilityLabel?: string;
  accessibilityRole?: string;
}) {
  return createElement(
    "div",
    {
      "data-testid": testID,
      "aria-label": accessibilityLabel,
      role: accessibilityRole,
    },
    children,
  );
}

function MockG({
  children,
  x,
  y,
  rotation,
  opacity,
  ref,
}: {
  children?: ReactNode;
  x?: number;
  y?: number;
  rotation?: number;
  opacity?: number;
  ref?: Ref<NativeSvgHandle>;
}) {
  useImperativeHandle(ref, () => ({
    setNativeProps(next: NativeSvgTransformProps) {
      mockState.nativePropsCalls.push(next);
    },
  }));
  return createElement(
    "g",
    {
      "data-x": x,
      "data-y": y,
      "data-rotation": rotation,
      "data-opacity": opacity,
    },
    children,
  );
}

function MockSvg({
  children,
  width,
  height,
  viewBox,
}: {
  children?: ReactNode;
  width?: number | string;
  height?: number | string;
  viewBox?: string;
}) {
  return createElement("svg", { width, height, viewBox }, children);
}

function MockDefs({ children }: { children?: ReactNode }) {
  return createElement("defs", null, children);
}

function MockLinearGradient({ id, children }: { id: string; children?: ReactNode }) {
  return createElement("linearGradient", { id }, children);
}

function MockRadialGradient({ id, children }: { id: string; children?: ReactNode }) {
  return createElement("radialGradient", { id }, children);
}

function MockStop({ offset, stopColor }: { offset: string; stopColor: string }) {
  return createElement("stop", { offset, stopColor });
}

function MockClipPath({ id, children }: { id: string; children?: ReactNode }) {
  return createElement("clipPath", { id }, children);
}

function MockPath({ d, fill, stroke }: { d: string; fill?: string; stroke?: string }) {
  return createElement("path", { d, fill, stroke });
}

function MockEllipse({ cx, cy, rx, ry }: { cx: number; cy: number; rx: number; ry: number }) {
  return createElement("ellipse", { cx, cy, rx, ry });
}

vi.mock("react-native", () => ({
  AccessibilityInfo: {
    isReduceMotionEnabled: vi.fn(async () => mockState.reduceMotionEnabled),
    addEventListener: vi.fn((_event: string, handler: (enabled: boolean) => void) => {
      mockState.reduceMotionListener = handler;
      return { remove: mockState.removeListener };
    }),
  },
  View: MockView,
}));

vi.mock("react-native-svg", () => ({
  default: MockSvg,
  Defs: MockDefs,
  LinearGradient: MockLinearGradient,
  RadialGradient: MockRadialGradient,
  Stop: MockStop,
  ClipPath: MockClipPath,
  G: MockG,
  Path: MockPath,
  Ellipse: MockEllipse,
}));

import { Duckvatar } from "../src/react-native.ts";

let rafCallbacks: Map<number, FrameRequestCallback>;
let nextRafId: number;

beforeEach(() => {
  Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);
  mockState.nativePropsCalls.length = 0;
  mockState.reduceMotionEnabled = false;
  mockState.reduceMotionListener = null;
  rafCallbacks = new Map();
  nextRafId = 1;

  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn((cb: FrameRequestCallback) => {
      const id = nextRafId++;
      rafCallbacks.set(id, cb);
      return id;
    }),
  );
  vi.stubGlobal(
    "cancelAnimationFrame",
    vi.fn((id: number) => {
      rafCallbacks.delete(id);
    }),
  );
});

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

function flushRaf(timestamp: number): void {
  const entries = Array.from(rafCallbacks.entries());
  rafCallbacks.clear();
  for (const [, cb] of entries) {
    cb(timestamp);
  }
}

test("evaluates cubic-bezier and linear easings accurately", () => {
  expect(evaluateEasing("linear", 0.5)).toBe(0.5);
  expect(evaluateEasing("cubic-bezier(0.23, 1, 0.32, 1)", 0)).toBe(0);
  expect(evaluateEasing("cubic-bezier(0.23, 1, 0.32, 1)", 1)).toBe(1);
  expect(evaluateEasing("cubic-bezier(0.23, 1, 0.32, 1)", 0.5)).toBeGreaterThan(0.5);
});

test("samples animated tracks across states including negative-delay sleep Zs and one-shot confetti", () => {
  const idleMid = sampleTrackMotion("idle", "duck", 1100);
  expect(typeof idleMid.y).toBe("number");

  const sleepZ = sampleTrackMotion("waiting", "drowsy-1", 0);
  expect(sleepZ.opacity).toBeGreaterThan(0);

  const confettiMid = sampleTrackMotion("done", "confetti-0", 600);
  expect(confettiMid.opacity).toBeGreaterThan(0);

  const confettiAfter = sampleTrackMotion("done", "confetti-0", 2500);
  expect(confettiAfter.opacity).toBe(0);
});

test("renders seeded React Native duck, animates via setNativeProps, transitions states, and cleans up", () => {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);

  act(() => {
    root.render(
      createElement(Duckvatar, {
        seed: "eugene",
        state: "idle",
        size: 80,
        testID: "rn-duck",
      }),
    );
  });

  const wrapper = container.querySelector('[data-testid="rn-duck"]');
  const svg = container.querySelector("svg");
  expect(wrapper).not.toBeNull();
  expect(wrapper?.getAttribute("aria-label")).toBe("idle duck");
  expect(svg?.getAttribute("width")).toBe("80");
  expect(svg?.getAttribute("viewBox")).toBe("-8 -19 224 267");
  expect(rafCallbacks.size).toBeGreaterThan(0);

  act(() => {
    flushRaf(0);
    flushRaf(500);
  });
  expect(mockState.nativePropsCalls.length).toBeGreaterThan(0);

  const callsBeforeUpdate = mockState.nativePropsCalls.length;
  act(() => {
    root.render(
      createElement(Duckvatar, {
        seed: "eugene",
        state: "working",
        size: 80,
        testID: "rn-duck",
      }),
    );
  });

  expect(wrapper?.getAttribute("aria-label")).toBe("working duck");
  act(() => {
    flushRaf(600);
    flushRaf(700);
    flushRaf(850);
  });
  expect(mockState.nativePropsCalls.length).toBeGreaterThan(callsBeforeUpdate);

  act(() => {
    root.render(
      createElement(Duckvatar, {
        definition: { body: "mallard", hat: "deerstalker", outfit: "trench", prop: "magnifier" },
        variant: "soft",
        state: "done",
        size: 120,
        sticker: false,
        shadow: false,
        accessibilityLabel: "Detective duck",
      }),
    );
  });

  const softSvg = container.querySelector("svg");
  expect(softSvg?.getAttribute("width")).toBe("120");
  expect(container.querySelector('[aria-label="Detective duck"]')).not.toBeNull();
  expect(softSvg?.innerHTML).toContain("linearGradient");

  act(() => {
    root.unmount();
  });

  expect(mockState.removeListener).toHaveBeenCalled();
  expect(container.querySelector("svg")).toBeNull();
});

test("respects reducedMotion prop and OS AccessibilityInfo reduceMotionChanged events", async () => {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);

  act(() => {
    root.render(
      createElement(Duckvatar, {
        seed: "agent-1",
        state: "thinking",
        reducedMotion: true,
      }),
    );
  });

  expect(rafCallbacks.size).toBe(0);

  act(() => {
    root.render(
      createElement(Duckvatar, {
        seed: "agent-1",
        state: "thinking",
      }),
    );
  });

  expect(rafCallbacks.size).toBeGreaterThan(0);
  expect(mockState.reduceMotionListener).not.toBeNull();

  act(() => {
    mockState.reduceMotionListener?.(true);
  });

  expect(rafCallbacks.size).toBe(0);

  act(() => {
    root.unmount();
  });
});
