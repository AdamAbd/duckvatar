declare module "react-native" {
  import type { ComponentType, ReactNode } from "react";

  export interface AccessibilitySubscription {
    remove(): void;
  }

  export const AccessibilityInfo: {
    isReduceMotionEnabled(): Promise<boolean>;
    addEventListener(
      eventName: "reduceMotionChanged",
      handler: (reduced: boolean) => void,
    ): AccessibilitySubscription;
  };

  export interface ViewProps {
    style?: unknown;
    accessible?: boolean;
    accessibilityRole?: string;
    accessibilityLabel?: string;
    testID?: string;
    children?: ReactNode;
  }

  export const View: ComponentType<ViewProps>;
}

declare module "react-native-svg" {
  import type { ComponentType, ReactNode, Ref } from "react";

  export interface NativeSvgTransformProps {
    x?: number;
    y?: number;
    originX?: number;
    originY?: number;
    rotation?: number;
    scaleX?: number;
    scaleY?: number;
    opacity?: number;
  }

  export interface NativeSvgHandle {
    setNativeProps?(props: NativeSvgTransformProps): void;
  }

  export interface SvgProps {
    width?: number | string;
    height?: number | string;
    viewBox?: string;
    children?: ReactNode;
  }

  export interface GProps {
    ref?: Ref<NativeSvgHandle>;
    x?: number;
    y?: number;
    originX?: number;
    originY?: number;
    rotation?: number;
    scaleX?: number;
    scaleY?: number;
    opacity?: number;
    clipPath?: string;
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    strokeLinecap?: "butt" | "round" | "square";
    strokeLinejoin?: "miter" | "bevel" | "round";
    children?: ReactNode;
  }

  export interface PathProps {
    d: string;
    fill?: string;
    fillOpacity?: number;
    stroke?: string;
    strokeWidth?: number;
    strokeOpacity?: number;
    strokeLinecap?: "butt" | "round" | "square";
    strokeLinejoin?: "miter" | "bevel" | "round";
  }

  export interface EllipseProps {
    cx: number;
    cy: number;
    rx: number;
    ry: number;
    fill?: string;
    opacity?: number;
  }

  export interface DefsProps {
    children?: ReactNode;
  }

  export interface LinearGradientProps {
    id: string;
    x1?: string | number;
    y1?: string | number;
    x2?: string | number;
    y2?: string | number;
    children?: ReactNode;
  }

  export interface RadialGradientProps {
    id: string;
    cx?: string | number;
    cy?: string | number;
    r?: string | number;
    children?: ReactNode;
  }

  export interface StopProps {
    offset: string | number;
    stopColor: string;
    stopOpacity?: number;
  }

  export interface ClipPathProps {
    id: string;
    children?: ReactNode;
  }

  const Svg: ComponentType<SvgProps>;
  export default Svg;
  export const Defs: ComponentType<DefsProps>;
  export const LinearGradient: ComponentType<LinearGradientProps>;
  export const RadialGradient: ComponentType<RadialGradientProps>;
  export const Stop: ComponentType<StopProps>;
  export const ClipPath: ComponentType<ClipPathProps>;
  export const G: ComponentType<GProps>;
  export const Path: ComponentType<PathProps>;
  export const Ellipse: ComponentType<EllipseProps>;
}
