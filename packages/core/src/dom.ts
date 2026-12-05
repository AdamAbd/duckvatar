import { scores } from "./motion.ts";
import { appearance, stateFrame, isTrack } from "./poses.ts";
import type { Track } from "./poses.ts";
import { renderArt } from "./render.ts";
import type { RenderOptions } from "./render.ts";
import type { DuckDefinition } from "./types.ts";

export interface MountOptions extends Pick<RenderOptions, "state" | "style" | "size"> {
  definition: DuckDefinition;
  /** Defaults to the preference of the element's document. */
  reducedMotion?: boolean;
}

export interface MountedDuck {
  update(options: Partial<MountOptions>): void;
  destroy(): void;
}

const transition = { duration: 200, easing: "cubic-bezier(0.23, 1, 0.32, 1)" };
const loopEasing = "cubic-bezier(0.77, 0, 0.175, 1)";

/** Attach an independently animated duck to an element. */
export function mountDuck(element: Element, options: MountOptions): MountedDuck {
  const doc = element.ownerDocument;
  const view = doc.defaultView;
  const preference = view?.matchMedia?.("(prefers-reduced-motion: reduce)");
  let reduced = options.reducedMotion ?? preference?.matches ?? false;
  let state = options.state ?? "idle";
  let destroyed = false;
  let svg: Element;
  let tracks: Array<{ track: Track; node: SVGElement }> = [];
  let animations: Array<Animation> = [];

  function stopMotion(): void {
    for (const animation of animations) {
      animation.cancel();
    }
    animations = [];
  }

  function play(): void {
    for (const { track, node } of tracks) {
      const motion = scores[state][track];
      if (!motion || typeof node.animate !== "function") {
        continue;
      }

      const still = stateFrame(state, track);
      const beats = motion.absolute ? motion.beats : ([[0, {}], ...motion.beats, [1, {}]] as const);
      const frames = beats.map(([offset, frame]) => ({
        ...appearance(motion.absolute ? frame : { ...still, ...frame }),
        offset,
        easing: motion.easing ?? loopEasing,
      }));
      const timing: KeyframeAnimationOptions = {
        duration: motion.duration,
        iterations: motion.iterations ?? Infinity,
      };
      if (motion.delay !== undefined) {
        timing.delay = motion.delay;
      }
      animations.push(node.animate(frames, timing));
    }
  }

  function showPose(animate: boolean): void {
    svg.setAttribute("data-state", state);
    svg.setAttribute("aria-label", `${state} duck`);
    const changes = tracks.map(({ track, node }) => {
      const current = animate ? view?.getComputedStyle(node) : undefined;
      return {
        node,
        from: current && { transform: current.transform, opacity: current.opacity },
        to: appearance(stateFrame(state, track)),
      };
    });
    stopMotion();
    for (const { node, from, to } of changes) {
      node.style.transform = to.transform;
      node.style.opacity = String(to.opacity);
      if (from && typeof node.animate === "function") {
        if (from.transform === to.transform && Number(from.opacity) === to.opacity) {
          continue;
        }
        if (Number(from.opacity) === 0 && to.opacity === 0) {
          continue;
        }
        animations.push(node.animate([from, to], transition));
      }
    }
    const last = animations.at(-1);
    if (last) {
      void last.finished.then(
        () => {
          if (!animations.includes(last)) {
            return;
          }
          stopMotion();
          play();
        },
        () => {},
      );
    } else if (!reduced) {
      play();
    }
  }

  function draw(): void {
    stopMotion();
    const template = doc.createElement("template");
    template.innerHTML = renderArt(options.definition, { ...options, state }, true);
    const next = template.content.firstElementChild!;
    if (svg?.parentNode === element) {
      svg.replaceWith(next);
    } else {
      element.append(next);
    }
    svg = next;
    tracks = Array.from(svg.querySelectorAll<SVGElement>("[data-motion]")).flatMap((node) => {
      const track = node.getAttribute("data-motion") ?? "";
      return isTrack(track) ? [{ node, track }] : [];
    });
    if (!reduced) {
      play();
    }
  }

  function onPreferenceChange(): void {
    if (options.reducedMotion !== undefined) {
      return;
    }
    const next = preference?.matches ?? false;
    if (next === reduced) {
      return;
    }
    reduced = next;
    showPose(false);
  }

  draw();
  preference?.addEventListener?.("change", onPreferenceChange);

  return {
    update(patch) {
      if (destroyed) {
        return;
      }
      const previous = options;
      const wasReduced = reduced;
      const previousState = state;
      options = { ...options, ...patch, definition: patch.definition ?? options.definition };
      state = options.state ?? "idle";
      reduced = options.reducedMotion ?? preference?.matches ?? false;

      if (
        (patch.definition !== undefined && patch.definition !== previous.definition) ||
        previous.style !== options.style ||
        previous.size !== options.size
      ) {
        draw();
      } else if (previousState !== state || wasReduced !== reduced) {
        showPose(!wasReduced && !reduced);
      }
    },
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      preference?.removeEventListener?.("change", onPreferenceChange);
      stopMotion();
      svg.remove();
      tracks = [];
    },
  };
}
