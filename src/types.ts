import type { CSSProperties } from "react";

export type RotatingCursorColors = {
  border: string;
  dot: string;
};

export type RotatingCursorSizes = {
  base: number;
  padding: number;
  dot: number;
  borderWidth: number;
  cornerGap: number;
};

export type RotatingCursorAnimation = {
  lerp: number;
  rotationSpeed: number;
  rotationLerp: number;
  scaleLerp: number;
};

export type RotatingCursorSpring = {
  strength: number;
  damping: number;
  velocityInfluence: number;
  resetOnHover: number;
};

export type RotatingCursorHover = {
  snapLerp: number;
  initialLerp: number;
  transitionThreshold: number;
  releaseThreshold: number;
};

export type RotatingCursorClick = {
  boxScale: number;
  dotScale: number;
};

export type RotatingCursorConfig = {
  sizes: RotatingCursorSizes;
  colors: RotatingCursorColors;
  animation: RotatingCursorAnimation;
  spring: RotatingCursorSpring;
  hover: RotatingCursorHover;
  click: RotatingCursorClick;
  selector: string;
  enabled: boolean;
};

export interface RotatingCursorProps {
  colors?: Partial<RotatingCursorColors>;
  sizes?: Partial<RotatingCursorSizes>;
  animation?: Partial<RotatingCursorAnimation>;
  spring?: Partial<RotatingCursorSpring>;
  hover?: Partial<RotatingCursorHover>;
  click?: Partial<RotatingCursorClick>;
  selector?: string;
  enabled?: boolean;
  hideSystemCursor?: boolean;
  className?: string;
  style?: CSSProperties;
  zIndex?: number;
  mixBlendMode?: CSSProperties["mixBlendMode"];
  pointerEvents?: CSSProperties["pointerEvents"];
}
