import { createElement, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { ReactElement, ReactNode } from "react";
import { AccessibilityInfo, View } from "react-native";
import Svg, {
  ClipPath,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from "react-native-svg";
import type { NativeSvgHandle } from "react-native-svg";
import { BORDER, OUTLINE, buildArt, confettiParts, signals } from "./parts.ts";
import type { DuckStyle, Part } from "./parts.ts";
import { isTrack, pivots, stateFrame } from "./poses.ts";
import type { Track } from "./poses.ts";
import { useResolvedDuckDefinition } from "./resolve.ts";
import { LINE, STICKER, VIEW, describeShape } from "./scene.ts";
import type { Gradient, PathInstruction } from "./scene.ts";
import {
  TRANSITION_DURATION_MS,
  TRANSITION_EASING,
  evaluateEasing,
  hasStateMotion,
  interpolateFrame,
  resolveFrame,
  sampleTrackMotion,
} from "./timeline.ts";
import type { ResolvedFrame } from "./timeline.ts";
import type { DuckDefinition, DuckState } from "./types.ts";

/** Concrete subset of React Native `ViewStyle` properties supported on the wrapper container. */
export interface NativeViewStyle {
  width?: number | `${number}%` | "auto";
  height?: number | `${number}%` | "auto";
  minWidth?: number | `${number}%`;
  minHeight?: number | `${number}%`;
  maxWidth?: number | `${number}%`;
  maxHeight?: number | `${number}%`;
  margin?: number | `${number}%` | "auto";
  marginTop?: number | `${number}%` | "auto";
  marginRight?: number | `${number}%` | "auto";
  marginBottom?: number | `${number}%` | "auto";
  marginLeft?: number | `${number}%` | "auto";
  marginHorizontal?: number | `${number}%` | "auto";
  marginVertical?: number | `${number}%` | "auto";
  padding?: number | `${number}%`;
  paddingTop?: number | `${number}%`;
  paddingRight?: number | `${number}%`;
  paddingBottom?: number | `${number}%`;
  paddingLeft?: number | `${number}%`;
  paddingHorizontal?: number | `${number}%`;
  paddingVertical?: number | `${number}%`;
  alignSelf?: "auto" | "flex-start" | "flex-end" | "center" | "stretch" | "baseline";
  alignItems?: "flex-start" | "flex-end" | "center" | "stretch" | "baseline";
  justifyContent?:
    | "flex-start"
    | "flex-end"
    | "center"
    | "space-between"
    | "space-around"
    | "space-evenly";
  flex?: number;
  flexGrow?: number;
  flexShrink?: number;
  position?: "relative" | "absolute";
  top?: number | `${number}%`;
  right?: number | `${number}%`;
  bottom?: number | `${number}%`;
  left?: number | `${number}%`;
  zIndex?: number;
  opacity?: number;
  backgroundColor?: string;
  borderRadius?: number;
  borderWidth?: number;
  borderColor?: string;
  overflow?: "visible" | "hidden" | "scroll";
}

/** React Native `StyleProp<ViewStyle>`-compatible style type without coupling declarations to `react-native`. */
export type NativeStyleValue =
  | NativeViewStyle
  | false
  | null
  | undefined
  | ReadonlyArray<NativeStyleValue>;

export interface DuckvatarNativeProps {
  /** Explicit duck definition. When omitted, `seed` generates one deterministically. */
  definition?: DuckDefinition;
  /** Deterministic seed string or number. Combined with `definition` as overrides when both are provided. */
  seed?: string | number;
  /** Animated agent state. Defaults to `"idle"`. */
  state?: DuckState;
  /** Visual rendering style: `"sticker"` (outlined paper sticker) or `"soft"` (3D gradient). Defaults to `"sticker"`. */
  variant?: DuckStyle;
  /** Width in density-independent pixels. Height follows the duck aspect ratio. Defaults to `220`. */
  size?: number;
  /** Draw the white die-cut border. Defaults to `true` for `"sticker"` style. */
  sticker?: boolean;
  /** Draw the floor shadow. Defaults to `true`. */
  shadow?: boolean;
  /** Force still poses (`true`) or live animation (`false`). Defaults to the OS reduce-motion preference. */
  reducedMotion?: boolean;
  /** Optional React Native `View` style applied to the wrapper container. */
  style?: NativeStyleValue;
  /** Accessible label for screen readers. Defaults to `"<state> duck"`. */
  accessibilityLabel?: string;
  /** Test identifier forwarded to the wrapper `View`. */
  testID?: string;
}

interface NativeScene {
  gradients: Array<{ id: string; gradient: Gradient }>;
  clips: Array<{ id: string; d: string }>;
  parts: Array<Part>;
  confetti: Array<Part>;
  marks: Array<Part>;
  floorColor: string;
  backingWidth: number;
  pathMap: Map<Part, Array<PathInstruction>>;
  clipMap: Map<Part, string>;
}

const VIEW_BOX = `${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`;

function hasContent(part: Part): boolean {
  return part.shapes.length > 0 || (part.children?.length ?? 0) > 0;
}

function buildNativeScene(
  definition: DuckDefinition,
  variant: DuckStyle,
  shadow: boolean,
  namespace: string,
): NativeScene {
  const soft = variant === "soft";
  const gradientIds = new Map<Gradient, string>();
  const gradients: Array<{ id: string; gradient: Gradient }> = [];
  const clips: Array<{ id: string; d: string }> = [];
  const pathMap = new Map<Part, Array<PathInstruction>>();
  const clipMap = new Map<Part, string>();

  function registerGradient(value: Gradient): string {
    let id = gradientIds.get(value);
    if (!id) {
      id = `${namespace}-g${gradients.length + 1}`;
      gradientIds.set(value, id);
      gradients.push({ id, gradient: value });
    }
    return `url(#${id})`;
  }

  function registerClip(d: string): string {
    const id = `${namespace}-c${clips.length + 1}`;
    clips.push({ id, d });
    return `url(#${id})`;
  }

  function indexPart(part: Part): void {
    const instructions: Array<PathInstruction> = [];
    for (const shape of part.shapes) {
      instructions.push(...describeShape(shape, soft, registerGradient));
    }
    pathMap.set(part, instructions);
    if (part.clip) {
      clipMap.set(part, registerClip(part.clip));
    }
    if (part.children) {
      for (const child of part.children) {
        if (hasContent(child)) {
          indexPart(child);
        }
      }
    }
  }

  const floorColor =
    soft && shadow
      ? registerGradient({ stops: ["#68454b", "#68454b"], radial: [50, 50, 50], fade: true })
      : OUTLINE;

  const parts = buildArt(definition, variant).filter(hasContent);
  const confetti = confettiParts.filter(hasContent);
  const marks = signals.filter(hasContent);

  for (const part of parts) {
    indexPart(part);
  }
  for (const part of confetti) {
    indexPart(part);
  }
  for (const part of marks) {
    indexPart(part);
  }

  return {
    gradients,
    clips,
    parts,
    confetti,
    marks,
    floorColor,
    backingWidth: (soft ? 0 : LINE) + STICKER * 2,
    pathMap,
    clipMap,
  };
}

function renderGradientDef(id: string, value: Gradient): ReactElement {
  const stops = value.stops.map((color, i) => {
    const offset = value.offsets?.[i] ?? (i * 100) / (value.stops.length - 1);
    const stopOpacity = value.fade && i === value.stops.length - 1 ? 0 : 1;
    return createElement(Stop, {
      key: `${id}-s${i}`,
      offset: `${offset}%`,
      stopColor: color,
      stopOpacity,
    });
  });

  if (value.radial) {
    const [cx, cy, r] = value.radial;
    return createElement(
      RadialGradient,
      { key: id, id, cx: `${cx}%`, cy: `${cy}%`, r: `${r}%` },
      stops,
    );
  }

  return createElement(
    LinearGradient,
    { key: id, id, x1: "0%", y1: "0%", x2: "28%", y2: "100%" },
    stops,
  );
}

function renderPathList(
  keyPrefix: string,
  paths: ReadonlyArray<PathInstruction>,
): Array<ReactElement> {
  return paths.map((item, i) =>
    createElement(Path, {
      key: `${keyPrefix}-p${i}`,
      d: item.d,
      fill: item.fill,
      fillOpacity: item.fillOpacity,
      stroke: item.stroke,
      strokeWidth: item.strokeWidth,
      strokeOpacity: item.strokeOpacity,
      strokeLinecap: item.stroke ? "round" : undefined,
      strokeLinejoin: item.stroke ? "round" : undefined,
    }),
  );
}

function renderEdgePaths(keyPrefix: string, part: Part): Array<ReactElement> {
  return part.shapes
    .filter((shape) => shape.edge)
    .map((shape, i) =>
      createElement(Path, {
        key: `${keyPrefix}-e${i}`,
        d: shape.d,
        fill: shape.ink === "z" ? "none" : undefined,
        strokeLinecap: "round",
        strokeLinejoin: "round",
      }),
    );
}

function applyNativeFrame(
  handles: Iterable<NativeSvgHandle>,
  track: Track,
  frame: ResolvedFrame,
): void {
  const [originX, originY] = pivots[track];
  const props = {
    x: frame.x,
    y: frame.y,
    originX,
    originY,
    rotation: frame.angle,
    scaleX: frame.scaleX,
    scaleY: frame.scaleY,
    opacity: frame.opacity,
  };
  for (const handle of handles) {
    handle.setNativeProps?.(props);
  }
}

/**
 * React Native animated SVG duck component powered by `react-native-svg`.
 * Supports all six agent states, smooth state transitions, and OS reduce-motion preferences.
 */
export function Duckvatar(props: DuckvatarNativeProps): ReactElement {
  const {
    definition,
    seed,
    state = "idle",
    variant = "sticker",
    size = 220,
    sticker = variant === "sticker",
    shadow = true,
    reducedMotion,
    style,
    accessibilityLabel,
    testID,
  } = props;

  const rawId = useId();
  const namespace = useMemo(() => `dv-${rawId.replaceAll(/[^a-z\d_-]/gi, "") || "rn"}`, [rawId]);
  const resolvedDefinition = useResolvedDuckDefinition(definition, seed);
  const [osReducedMotion, setOsReducedMotion] = useState(false);
  const reduced = reducedMotion ?? osReducedMotion;

  const [trackHandles] = useState<Map<Track, Map<string, NativeSvgHandle>>>(() => new Map());
  const currentFramesRef = useRef<Map<Track, ResolvedFrame>>(new Map());
  const previousStateRef = useRef<DuckState>(state);

  useEffect(() => {
    if (reducedMotion !== undefined) {
      return;
    }
    let active = true;
    void AccessibilityInfo?.isReduceMotionEnabled?.().then(
      (enabled) => {
        if (active) {
          setOsReducedMotion(Boolean(enabled));
        }
      },
      () => {},
    );
    const subscription = AccessibilityInfo?.addEventListener?.("reduceMotionChanged", (enabled) => {
      setOsReducedMotion(Boolean(enabled));
    });
    return () => {
      active = false;
      subscription?.remove?.();
    };
  }, [reducedMotion]);

  const registerHandle = useCallback(
    (track: Track, key: string, node: NativeSvgHandle | null) => {
      let handles = trackHandles.get(track);
      if (node) {
        if (!handles) {
          handles = new Map();
          trackHandles.set(track, handles);
        }
        handles.set(key, node);
      } else if (handles) {
        handles.delete(key);
        if (handles.size === 0) {
          trackHandles.delete(track);
        }
      }
    },
    [trackHandles],
  );

  const scene = useMemo(
    () => buildNativeScene(resolvedDefinition, variant, shadow, namespace),
    [resolvedDefinition, variant, shadow, namespace],
  );

  useEffect(() => {
    const tracks = Array.from(trackHandles.keys());
    const previousState = previousStateRef.current;
    previousStateRef.current = state;

    if (reduced || typeof requestAnimationFrame !== "function") {
      for (const track of tracks) {
        const frame = resolveFrame(stateFrame(state, track));
        currentFramesRef.current.set(track, frame);
        const handles = trackHandles.get(track);
        if (handles) {
          applyNativeFrame(handles.values(), track, frame);
        }
      }
      return;
    }

    const shouldTransition = previousState !== state;
    const fromFrames = new Map<Track, ResolvedFrame>();
    const targetFrames = new Map<Track, ResolvedFrame>();
    if (shouldTransition) {
      for (const track of tracks) {
        fromFrames.set(
          track,
          currentFramesRef.current.get(track) ?? resolveFrame(stateFrame(previousState, track)),
        );
        targetFrames.set(track, resolveFrame(stateFrame(state, track)));
      }
    }

    const canAnimateLoop = hasStateMotion(state);
    let rafId: number | null = null;
    let startTime: number | null = null;
    let loopStartTime: number | null = null;

    const tick = (now: number) => {
      if (startTime === null) {
        startTime = now;
      }

      if (shouldTransition && loopStartTime === null) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / TRANSITION_DURATION_MS);
        const eased = evaluateEasing(TRANSITION_EASING, progress);
        for (const track of tracks) {
          const from = fromFrames.get(track)!;
          const to = targetFrames.get(track)!;
          const frame = interpolateFrame(from, to, eased);
          currentFramesRef.current.set(track, frame);
          const handles = trackHandles.get(track);
          if (handles) {
            applyNativeFrame(handles.values(), track, frame);
          }
        }
        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
          return;
        }
        loopStartTime = now;
        if (!canAnimateLoop) {
          return;
        }
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (!canAnimateLoop) {
        for (const track of tracks) {
          const frame = resolveFrame(stateFrame(state, track));
          currentFramesRef.current.set(track, frame);
          const handles = trackHandles.get(track);
          if (handles) {
            applyNativeFrame(handles.values(), track, frame);
          }
        }
        return;
      }

      const loopOrigin = loopStartTime ?? startTime;
      const elapsedMs = now - loopOrigin;
      for (const track of tracks) {
        const frame = sampleTrackMotion(state, track, elapsedMs);
        currentFramesRef.current.set(track, frame);
        const handles = trackHandles.get(track);
        if (handles) {
          applyNativeFrame(handles.values(), track, frame);
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(rafId);
      }
    };
  }, [state, reduced, scene, trackHandles]);

  const height = Math.round((size * VIEW.h) / VIEW.w);
  const soft = variant === "soft";

  function renderGroup(key: string, id: string, children: ReactNode): ReactElement {
    if (!isTrack(id)) {
      return createElement(G, { key }, children);
    }
    const [originX, originY] = pivots[id];
    const frame = resolveFrame(stateFrame(state, id));
    return createElement(
      G,
      {
        key,
        ref: (node: NativeSvgHandle | null) => {
          registerHandle(id, key, node);
        },
        x: frame.x,
        y: frame.y,
        originX,
        originY,
        rotation: frame.angle,
        scaleX: frame.scaleX,
        scaleY: frame.scaleY,
        opacity: frame.opacity,
      },
      children,
    );
  }

  function renderPart(part: Part, keyPrefix: string): ReactElement {
    const key = `${keyPrefix}-${part.id}`;
    const paths = scene.pathMap.get(part) ?? [];
    const childNodes: Array<ReactNode> = [
      ...renderPathList(key, paths),
      ...(part.children?.filter(hasContent).map((child) => renderPart(child, key)) ?? []),
    ];
    const grouped = renderGroup(key, part.id, childNodes);
    const clipPath = scene.clipMap.get(part);
    return clipPath ? createElement(G, { key: `${key}-clip`, clipPath }, grouped) : grouped;
  }

  function renderMark(part: Part, keyPrefix: string): ReactElement {
    const key = `${keyPrefix}-${part.id}`;
    const edgePaths = sticker ? renderEdgePaths(`${key}-bg`, part) : [];
    const paths = scene.pathMap.get(part) ?? [];
    const childNodes: Array<ReactNode> = [
      ...(edgePaths.length > 0
        ? [
            createElement(
              G,
              {
                key: `${key}-backing`,
                fill: BORDER,
                stroke: BORDER,
                strokeWidth: scene.backingWidth,
                strokeLinecap: "round",
                strokeLinejoin: "round",
              },
              edgePaths,
            ),
          ]
        : []),
      ...renderPathList(key, paths),
      ...(part.children?.filter(hasContent).map((child) => renderMark(child, key)) ?? []),
    ];
    return renderGroup(key, part.id, childNodes);
  }

  const defsChildren: Array<ReactElement> = [
    ...scene.gradients.map(({ id, gradient }) => renderGradientDef(id, gradient)),
    ...scene.clips.map(({ id, d }) =>
      createElement(ClipPath, { key: id, id }, createElement(Path, { d })),
    ),
  ];

  const floorNode = shadow
    ? renderGroup(
        "shadow",
        "shadow",
        createElement(Ellipse, {
          cx: 99,
          cy: 231,
          rx: soft ? 78 : 69,
          ry: soft ? 13 : 8,
          fill: scene.floorColor,
          opacity: soft ? 0.34 : 0.18,
        }),
      )
    : null;

  const backingNode = sticker
    ? createElement(
        G,
        {
          key: "sticker-backing",
          fill: BORDER,
          stroke: BORDER,
          strokeWidth: scene.backingWidth,
          strokeLinecap: "round",
          strokeLinejoin: "round",
        },
        scene.parts.flatMap((part) => {
          const edgePaths = renderEdgePaths(`edge-${part.id}`, part);
          return edgePaths.length > 0 ? [renderGroup(`edge-${part.id}`, part.id, edgePaths)] : [];
        }),
      )
    : null;

  const burstNodes = scene.confetti.map((part) => renderPart(part, "burst"));
  const partNodes = scene.parts.map((part) => renderPart(part, "part"));
  const markNodes = scene.marks.map((part) => renderMark(part, "mark"));

  const duckNode = renderGroup("duck", "duck", [backingNode, ...partNodes]);

  const svgElement = createElement(
    Svg,
    { width: size, height, viewBox: VIEW_BOX },
    defsChildren.length > 0 ? createElement(Defs, { key: "defs" }, defsChildren) : null,
    floorNode,
    ...burstNodes,
    duckNode,
    ...markNodes,
  );

  return createElement(
    View,
    {
      style: [{ width: size, height }, style],
      accessible: true,
      accessibilityRole: "image",
      accessibilityLabel: accessibilityLabel ?? `${state} duck`,
      testID,
    },
    svgElement,
  );
}
