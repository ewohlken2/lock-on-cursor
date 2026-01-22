"use client";

import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import type {
  RotatingCursorConfig,
  RotatingCursorProps,
  RotatingCursorSpring,
} from "./types";

// ============================================================================
// Default Configuration
// ============================================================================
const DEFAULT_CONFIG: RotatingCursorConfig = {
  sizes: {
    base: 48,
    padding: 4,
    dot: 6,
    borderWidth: 3,
    cornerGap: 12,
  },
  colors: {
    border: "#9fe8ff",
    dot: "#bfffe2",
  },
  animation: {
    lerp: 0.15,
    rotationSpeed: 0.25,
    rotationLerp: 0.18,
    scaleLerp: 0.06,
  },
  spring: {
    strength: 0.075,
    damping: 0.55,
    velocityInfluence: 0.7,
    resetOnHover: 0.2,
  },
  hover: {
    snapLerp: 0.9,
    initialLerp: 0.15,
    transitionThreshold: 2,
    releaseThreshold: 0.5,
  },
  click: {
    boxScale: 0.85,
    dotScale: 0.55,
  },
  selector: "[data-cursor]",
  enabled: true,
};

// ============================================================================
// Utility Functions
// ============================================================================
const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const normalizeDeg = (deg: number) => ((deg % 360) + 360) % 360;

const angleDistance = (a: number, b: number) => {
  const diff = Math.abs(a - b) % 360;
  return diff > 180 ? 360 - diff : diff;
};

const isCloserToVerticalRotation = (deg: number) => {
  const n = normalizeDeg(deg);
  const distToVertical = Math.min(angleDistance(n, 90), angleDistance(n, 270));
  const distToHorizontal = Math.min(angleDistance(n, 0), angleDistance(n, 180));
  return distToVertical < distToHorizontal;
};

const snapToRightAngle = (deg: number) => Math.round(deg / 90) * 90;

const getCenterPosition = (rect: DOMRect) => ({
  x: rect.left + rect.width / 2,
  y: rect.top + rect.height / 2,
});

const lerp = (current: number, target: number, factor: number) =>
  current + (target - current) * factor;

const mergeConfig = (
  base: RotatingCursorConfig,
  ...overrides: Array<Partial<RotatingCursorConfig> | undefined>
): RotatingCursorConfig =>
  overrides.reduce((acc, override) => {
    if (!override) return acc;
    return {
      ...acc,
      ...override,
      sizes: { ...acc.sizes, ...override.sizes },
      colors: { ...acc.colors, ...override.colors },
      animation: { ...acc.animation, ...override.animation },
      spring: { ...acc.spring, ...override.spring },
      hover: { ...acc.hover, ...override.hover },
      click: { ...acc.click, ...override.click },
    };
  }, base);

const normalizeConfig = (config: RotatingCursorConfig): RotatingCursorConfig => {
  const selector = config.selector?.trim()
    ? config.selector
    : DEFAULT_CONFIG.selector;

  return {
    ...config,
    enabled: config.enabled ?? DEFAULT_CONFIG.enabled,
    selector,
    sizes: {
      base: Math.max(1, config.sizes.base),
      padding: Math.max(0, config.sizes.padding),
      dot: Math.max(1, config.sizes.dot),
      borderWidth: Math.max(0, config.sizes.borderWidth),
      cornerGap: Math.max(0, config.sizes.cornerGap),
    },
    animation: {
      lerp: clamp(config.animation.lerp, 0.01, 1),
      rotationSpeed: config.animation.rotationSpeed,
      rotationLerp: clamp(config.animation.rotationLerp, 0.01, 1),
      scaleLerp: clamp(config.animation.scaleLerp, 0.01, 1),
    },
    spring: {
      strength: clamp(config.spring.strength, 0, 1),
      damping: clamp(config.spring.damping, 0, 1),
      velocityInfluence: Math.max(0, config.spring.velocityInfluence),
      resetOnHover: clamp(config.spring.resetOnHover, 0, 1),
    },
    hover: {
      snapLerp: clamp(config.hover.snapLerp, 0.01, 1),
      initialLerp: clamp(config.hover.initialLerp, 0.01, 1),
      transitionThreshold: Math.max(0, config.hover.transitionThreshold),
      releaseThreshold: Math.max(0, config.hover.releaseThreshold),
    },
    click: {
      boxScale: clamp(config.click.boxScale, 0.1, 2),
      dotScale: clamp(config.click.dotScale, 0.1, 2),
    },
  };
};

const buildConfig = (props: RotatingCursorProps): RotatingCursorConfig => {
  const merged = mergeConfig(DEFAULT_CONFIG, {
    sizes: props.sizes,
    colors: props.colors,
    animation: props.animation,
    spring: props.spring,
    hover: props.hover,
    click: props.click,
    selector: props.selector,
    enabled: props.enabled,
  });

  return normalizeConfig(merged);
};

// ============================================================================
// Drawing Functions
// ============================================================================
const drawBox = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  rotation: number,
  scale: number,
  config: RotatingCursorConfig
) => {
  ctx.save();

  const offsetX = width / 2;
  const offsetY = height / 2;

  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.translate(-offsetX, -offsetY);

  ctx.strokeStyle = config.colors.border;
  ctx.lineWidth = config.sizes.borderWidth;
  ctx.beginPath();

  // Draw corner segments only
  const gap = config.sizes.cornerGap;

  // Top-left corner
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.min(gap, width), 0);
  ctx.moveTo(0, 0);
  ctx.lineTo(0, Math.min(gap, height));

  // Top-right corner
  ctx.moveTo(Math.max(0, width - gap), 0);
  ctx.lineTo(width, 0);
  ctx.moveTo(width, 0);
  ctx.lineTo(width, Math.min(gap, height));

  // Bottom-left corner
  ctx.moveTo(0, Math.max(0, height - gap));
  ctx.lineTo(0, height);
  ctx.moveTo(0, height);
  ctx.lineTo(Math.min(gap, width), height);

  // Bottom-right corner
  ctx.moveTo(Math.max(0, width - gap), height);
  ctx.lineTo(width, height);
  ctx.moveTo(width, Math.max(0, height - gap));
  ctx.lineTo(width, height);

  ctx.stroke();
  ctx.restore();
};

const drawDot = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  config: RotatingCursorConfig
) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = config.colors.dot;
  ctx.beginPath();
  ctx.arc(0, 0, config.sizes.dot / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

// ============================================================================
// Spring Physics
// ============================================================================
class SpringPhysics {
  offset = { x: 0, y: 0 };
  velocity = { x: 0, y: 0 };

  update(anchor: { x: number; y: number }, spring: RotatingCursorSpring) {
    // Spring force pulling back to anchor
    const forceX = -this.offset.x * spring.strength;
    const forceY = -this.offset.y * spring.strength;

    this.velocity.x += forceX;
    this.velocity.y += forceY;

    // Apply damping
    this.velocity.x *= spring.damping;
    this.velocity.y *= spring.damping;

    // Integrate position
    this.offset.x += this.velocity.x;
    this.offset.y += this.velocity.y;

    return {
      x: anchor.x + this.offset.x,
      y: anchor.y + this.offset.y,
    };
  }

  injectVelocity(
    deltaX: number,
    deltaY: number,
    spring: RotatingCursorSpring
  ) {
    this.velocity.x += deltaX * spring.velocityInfluence;
    this.velocity.y += deltaY * spring.velocityInfluence;
  }

  reset() {
    this.offset = { x: 0, y: 0 };
    this.velocity = { x: 0, y: 0 };
  }

  dampen(factor: number) {
    this.offset.x *= factor;
    this.offset.y *= factor;
    this.velocity.x *= factor;
    this.velocity.y *= factor;
  }
}

// ============================================================================
// Cursor State
// ============================================================================
type CursorState = "free" | "hovering" | "releasing";

interface CursorData {
  // Position tracking
  mouse: { x: number; y: number };
  actualMouse: { x: number; y: number };
  prevMouse: { x: number; y: number };
  position: { x: number; y: number };
  hasPointer: boolean;

  // State
  state: CursorState;
  isActive: boolean;
  isHoverTransition: boolean;

  // Hover target
  hoveredElement: HTMLElement | null;
  hoveredRect: DOMRect | null;
  targetAnchor: { x: number; y: number } | null;

  // Animation
  rotation: number;
  targetRotation: number;
  cursorSize: { width: number; height: number };
  boxScale: number;
  dotScale: number;

  // Physics
  spring: SpringPhysics;
}

const createCursorData = (config: RotatingCursorConfig): CursorData => ({
  mouse: { x: 0, y: 0 },
  actualMouse: { x: 0, y: 0 },
  prevMouse: { x: 0, y: 0 },
  position: { x: 0, y: 0 },
  state: "free",
  isActive: false,
  isHoverTransition: false,
  hasPointer: false,
  hoveredElement: null,
  hoveredRect: null,
  targetAnchor: null,
  rotation: 0,
  targetRotation: 0,
  cursorSize: { width: config.sizes.base, height: config.sizes.base },
  boxScale: 1.0,
  dotScale: 1.0,
  spring: new SpringPhysics(),
});

// ============================================================================
// Main Component
// ============================================================================
export default function RotatingCursor(props: RotatingCursorProps) {
  const config = useMemo(
    () => buildConfig(props),
    [
      props.colors,
      props.sizes,
      props.animation,
      props.spring,
      props.hover,
      props.click,
      props.selector,
      props.enabled,
    ]
  );

  const dataRef = useRef<CursorData>(createCursorData(config));
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prevCursorRef = useRef<string | null>(null);
  const hideSystemCursor = props.hideSystemCursor ?? false;

  const canvasStyle = useMemo(() => {
    const baseStyle: CSSProperties = {
      position: "fixed",
      top: 0,
      left: 0,
      pointerEvents: props.pointerEvents ?? "none",
      zIndex: props.zIndex ?? 99999,
      mixBlendMode: props.mixBlendMode ?? "difference",
    };

    return props.style ? { ...baseStyle, ...props.style } : baseStyle;
  }, [props.pointerEvents, props.zIndex, props.mixBlendMode, props.style]);

  useEffect(() => {
    if (typeof document === "undefined") return;

    const { body } = document;
    const shouldHide = config.enabled && hideSystemCursor;

    if (shouldHide) {
      if (prevCursorRef.current === null) {
        prevCursorRef.current = body.style.cursor;
      }
      body.style.cursor = "none";
    } else if (prevCursorRef.current !== null) {
      body.style.cursor = prevCursorRef.current;
      prevCursorRef.current = null;
    }

    return () => {
      if (prevCursorRef.current !== null) {
        body.style.cursor = prevCursorRef.current;
        prevCursorRef.current = null;
      }
    };
  }, [config.enabled, hideSystemCursor]);

  useEffect(() => {
    if (!config.enabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const data = dataRef.current;
    data.cursorSize.width = config.sizes.base;
    data.cursorSize.height = config.sizes.base;

    // ========================================================================
    // Canvas Setup
    // ========================================================================
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // ========================================================================
    // Mouse Event Handlers
    // ========================================================================
    const initMousePos = (e: MouseEvent) => {
      data.prevMouse.x = e.clientX;
      data.prevMouse.y = e.clientY;
      data.actualMouse.x = e.clientX;
      data.actualMouse.y = e.clientY;
      data.mouse.x = e.clientX;
      data.mouse.y = e.clientY;
      data.position.x = e.clientX;
      data.position.y = e.clientY;
    };

    const onMove = (e: MouseEvent) => {
      if (!data.hasPointer) {
        initMousePos(e);
        data.hasPointer = true;
      }

      const deltaX = e.clientX - data.prevMouse.x;
      const deltaY = e.clientY - data.prevMouse.y;

      data.actualMouse.x = e.clientX;
      data.actualMouse.y = e.clientY;

      // Update box position when free
      if (data.state === "free") {
        data.mouse.x = e.clientX;
        data.mouse.y = e.clientY;
      }

      // Inject velocity into spring when hovering
      if (data.state === "hovering") {
        data.spring.injectVelocity(deltaX, deltaY, config.spring);
      }

      data.prevMouse.x = e.clientX;
      data.prevMouse.y = e.clientY;
    };
    window.addEventListener("mousemove", onMove);

    const onMouseDown = (e: MouseEvent) => {
      if (!data.hasPointer) {
        initMousePos(e);
        data.hasPointer = true;
      }
      data.isActive = true;
    };
    const onMouseUp = () => {
      data.isActive = false;
    };
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);

    // ========================================================================
    // Hover Event Handlers (using event delegation for dynamic elements)
    // ========================================================================
    const onEnter = (e: MouseEvent) => {
      const target = e.target as HTMLElement;

      // Find the closest element with selector
      const el = target.closest<HTMLElement>(config.selector);
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const centerPos = getCenterPosition(rect);

      // Handle transition from another hovered element
      if (data.state === "hovering") {
        data.spring.dampen(config.spring.resetOnHover);
      } else {
        data.spring.reset();
      }

      data.state = "hovering";
      data.hoveredElement = el;
      data.hoveredRect = rect;
      data.targetAnchor = { x: centerPos.x, y: centerPos.y };
      data.isHoverTransition = true;
      data.targetRotation = snapToRightAngle(data.rotation);
    };

    const onLeave = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const el = target.closest<HTMLElement>(config.selector);

      // Only trigger leave if we're actually leaving a cursor element
      if (!el) return;

      data.state = "releasing";
      data.isHoverTransition = false;
      data.spring.reset();
      data.hoveredElement = null;
      data.hoveredRect = null;
      data.targetAnchor = null;
    };

    // Use event delegation on document to catch dynamically added elements
    document.addEventListener("mouseover", onEnter);
    document.addEventListener("mouseout", onLeave);

    // ========================================================================
    // Animation Loop
    // ========================================================================
    const updateSize = () => {
      const targetWidth =
        data.state === "hovering" && data.hoveredRect
          ? data.hoveredRect.width + config.sizes.padding
          : config.sizes.base;
      const targetHeight =
        data.state === "hovering" && data.hoveredRect
          ? data.hoveredRect.height + config.sizes.padding
          : config.sizes.base;

      data.cursorSize.width = lerp(
        data.cursorSize.width,
        targetWidth,
        config.animation.lerp
      );
      data.cursorSize.height = lerp(
        data.cursorSize.height,
        targetHeight,
        config.animation.lerp
      );
    };

    const updatePosition = () => {
      if (data.state === "hovering" && data.hoveredRect && data.targetAnchor) {
        // Update hovered rect if element still exists
        if (data.hoveredElement) {
          data.hoveredRect = data.hoveredElement.getBoundingClientRect();
          const center = getCenterPosition(data.hoveredRect);
          data.targetAnchor = { x: center.x, y: center.y };
        }

        // Smoothly animate anchor to target position
        const lerpSpeed = data.isHoverTransition
          ? config.hover.initialLerp
          : config.hover.snapLerp;

        const dx = data.targetAnchor.x - data.mouse.x;
        const dy = data.targetAnchor.y - data.mouse.y;
        const distance = Math.hypot(dx, dy);

        data.mouse.x = lerp(data.mouse.x, data.targetAnchor.x, lerpSpeed);
        data.mouse.y = lerp(data.mouse.y, data.targetAnchor.y, lerpSpeed);

        if (data.isHoverTransition && distance < config.hover.transitionThreshold) {
          data.isHoverTransition = false;
        }

        // Apply spring physics
        const springPos = data.spring.update(data.mouse, config.spring);
        data.position = springPos;
      } else if (data.state === "releasing") {
        // Freeze anchor while releasing
        data.mouse.x = data.position.x;
        data.mouse.y = data.position.y;

        // Animate toward real cursor
        data.position.x = lerp(
          data.position.x,
          data.actualMouse.x,
          config.animation.lerp
        );
        data.position.y = lerp(
          data.position.y,
          data.actualMouse.y,
          config.animation.lerp
        );

        const dx = data.actualMouse.x - data.position.x;
        const dy = data.actualMouse.y - data.position.y;

        if (Math.hypot(dx, dy) < config.hover.releaseThreshold) {
          data.state = "free";
        }
      } else {
        // Free state - follow cursor directly
        data.position.x = data.actualMouse.x;
        data.position.y = data.actualMouse.y;
      }
    };

    const updateRotation = () => {
      if (data.state === "free") {
        data.rotation = (data.rotation + config.animation.rotationSpeed) % 360;
        data.targetRotation = data.rotation;
      } else {
        data.rotation = lerp(
          data.rotation,
          data.targetRotation,
          config.animation.rotationLerp
        );
      }
    };

    const updateScale = () => {
      const targetBoxScale = data.isActive ? config.click.boxScale : 1.0;
      const targetDotScale = data.isActive ? config.click.dotScale : 1.0;

      data.boxScale = lerp(
        data.boxScale,
        targetBoxScale,
        config.animation.scaleLerp
      );
      data.dotScale = lerp(
        data.dotScale,
        targetDotScale,
        config.animation.scaleLerp
      );
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Determine dimensions based on rotation
      const vertical = isCloserToVerticalRotation(data.targetRotation);
      const drawWidth = vertical
        ? data.cursorSize.height
        : data.cursorSize.width;
      const drawHeight = vertical
        ? data.cursorSize.width
        : data.cursorSize.height;

      // Draw box cursor
      drawBox(
        ctx,
        data.position.x,
        data.position.y,
        drawWidth,
        drawHeight,
        data.rotation,
        data.boxScale,
        config
      );

      // Draw dot cursor (always follows actual mouse)
      drawDot(ctx, data.actualMouse.x, data.actualMouse.y, data.dotScale, config);
    };

    let animationFrameId = 0;
    const animate = () => {
      updateSize();
      updatePosition();
      updateRotation();
      updateScale();
      draw();
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    // ========================================================================
    // Cleanup
    // ========================================================================
    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("resize", resizeCanvas);
      document.removeEventListener("mouseover", onEnter);
      document.removeEventListener("mouseout", onLeave);
    };
  }, [config]);

  if (!config.enabled) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      className={props.className}
      style={canvasStyle}
    />
  );
}
