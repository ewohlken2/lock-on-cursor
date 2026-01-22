# lock-on-cursor

A rotating, lock-on canvas cursor for React.

## Usage

```tsx
import RotatingCursor from "lock-on-cursor";

export default function Page() {
  return (
    <>
      <RotatingCursor />
      {/* ... */}
    </>
  );
}
```

Elements you want to attract the cursor should include the `data-cursor` attribute (or override `selector`).

## Customization

### Colors + Sizes

```tsx
<RotatingCursor
  colors={{ border: "#ff6b6b", dot: "#ffe66d" }}
  sizes={{ base: 56, borderWidth: 2, dot: 8 }}
/>
```

### Motion + Physics

```tsx
<RotatingCursor
  animation={{ rotationSpeed: -0.3, lerp: 0.12 }}
  spring={{ strength: 0.09, damping: 0.5, velocityInfluence: 0.9 }}
  hover={{ snapLerp: 0.95, initialLerp: 0.2 }}
/>
```

### Target selector

```tsx
<RotatingCursor selector="[data-lockon]" />
```

### Canvas styling

```tsx
<RotatingCursor
  mixBlendMode="screen"
  zIndex={100000}
  style={{ opacity: 0.9 }}
/>
```

## Props
- `colors`: `{ border, dot }`
- `sizes`: `{ base, padding, dot, borderWidth, cornerGap }`
- `animation`: `{ lerp, rotationSpeed, rotationLerp, scaleLerp }`
- `spring`: `{ strength, damping, velocityInfluence, resetOnHover }`
- `hover`: `{ snapLerp, initialLerp, transitionThreshold, releaseThreshold }`
- `click`: `{ boxScale, dotScale }`
- `selector`: CSS selector for hover targets (default: `[data-cursor]`)
- `enabled`: toggle rendering
- `hideSystemCursor`: hide the default cursor when enabled
- `className`, `style`, `zIndex`, `mixBlendMode`, `pointerEvents`: canvas presentation

## Development

- `npm run build` - build the library to `dist`
- `npm run dev:demo` - run the demo app
- `npm run build:demo` - build the demo app
- `npm run preview:demo` - preview the demo build
