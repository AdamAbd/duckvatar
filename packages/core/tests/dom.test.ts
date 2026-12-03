// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { mountDuck } from "../src/dom.ts";
import { renderDuckSvg } from "../src/index.ts";

const definition = { body: "white", hat: "beanie", outfit: "scarf" } as const;

const pref = Object.assign(new EventTarget(), { matches: false });
const animate = vi.fn(() => ({
  cancel: vi.fn(),
  finished: new Promise<Animation>(() => {}),
}));

beforeEach(() => {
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

test("mounts, transitions on the existing SVG, and removes only its own work", () => {
  const addListener = vi.spyOn(pref, "addEventListener");
  const removeListener = vi.spyOn(pref, "removeEventListener");
  document.body.innerHTML = "<div><span>Existing content</span></div>";
  const target = document.body.firstElementChild!;
  const first = mountDuck(target, { definition, size: 64 });
  const svg = target.querySelector("svg");
  expect(svg?.getAttribute("width")).toBe("64");
  expect(svg?.getAttribute("data-state")).toBe("idle");
  expect(animate).toHaveBeenCalled();
  const other = mountDuck(target, { definition, state: "waiting", style: "soft" });

  first.update({ state: "working" });
  expect(target.querySelector("svg")).toBe(svg);
  expect(svg?.getAttribute("aria-label")).toBe("working duck");
  expect(animate.mock.results[0]?.value.cancel).toHaveBeenCalledOnce();
  expect(animate).toHaveBeenCalledWith(
    expect.any(Array),
    expect.objectContaining({ duration: 200 }),
  );

  first.destroy();
  first.destroy();
  first.update({ state: "done" });
  expect(removeListener).toHaveBeenCalledWith("change", addListener.mock.calls[0]?.[1]);
  expect(target.querySelector("span")?.textContent).toBe("Existing content");
  expect(target.querySelectorAll("svg")).toHaveLength(1);
  expect(target.querySelector("svg")?.getAttribute("data-state")).toBe("waiting");
  other.destroy();
  expect(target.querySelector("svg")).toBeNull();
  addListener.mockRestore();
  removeListener.mockRestore();
});

test("follows reduced motion, shows the static pose, and allows overrides in both directions", () => {
  pref.matches = true;
  const duck = mountDuck(document.body, { definition, state: "waiting" });
  const svg = document.body.querySelector("svg")!;
  expect(animate).not.toHaveBeenCalled();
  const template = document.createElement("template");
  template.innerHTML = renderDuckSvg(definition, { state: "waiting" });
  for (const part of ["duck", "foot-near", "sleepy-eyes", "drowsy"]) {
    const selector = `[data-part="${part}"]`;
    expect(svg.querySelector(selector)?.getAttribute("style")).toBe(
      template.content.querySelector(selector)?.getAttribute("style"),
    );
  }

  duck.update({ state: "thinking" });
  expect(animate).not.toHaveBeenCalled();
  expect(svg.getAttribute("data-state")).toBe("thinking");

  duck.update({ reducedMotion: false });
  expect(animate).toHaveBeenCalled();
  const active = animate.mock.results.at(-1)?.value;
  duck.update({ reducedMotion: true });
  expect(active?.cancel).toHaveBeenCalledOnce();

  animate.mockClear();
  pref.matches = false;
  pref.dispatchEvent(new Event("change"));
  expect(animate).not.toHaveBeenCalled();
  duck.update({ reducedMotion: undefined });
  expect(animate).toHaveBeenCalled();
  const restarted = animate.mock.results.at(-1)?.value;
  pref.matches = true;
  pref.dispatchEvent(new Event("change"));
  expect(restarted?.cancel).toHaveBeenCalledOnce();
  duck.destroy();
});
