## Plan: Make `lock-on-cursor` fully customizable

### 1) Audit current API + defaults
- Read `src` to identify current hard-coded values (colors, sizes, speeds, easing, blend modes, etc.).
- List the minimal set of user-facing knobs that map to those values.
- Decide stable defaults that preserve existing behavior.

### 2) Design a flexible public API
- Expose a typed config object (e.g., `RotatingCursorProps`) with optional parameters:
  - `colors` (e.g., `primary`, `secondary`, `glow`, `trail`, `stroke`).
  - `size` (outer/inner radius), `strokeWidth`, `gap`.
  - `rotationSpeed`, `spinDirection`, `hoverScale`.
  - `lockOnRadius`, `magnetStrength`, `falloff`.
  - `blendMode`, `opacity`, `shadow`.
- Allow quick presets via `variant` (e.g., `"classic" | "neon" | "mono"`), with explicit props overriding the preset.

### 3) Implement parameter handling
- Thread props into the canvas drawing logic.
- Centralize defaults in a `DEFAULT_CONFIG` object and merge with user props.
- Validate/normalize inputs (e.g., clamp ranges, handle missing colors).

### 4) Update types + exports
- Export the config types so consumers get autocomplete.
- Ensure props are documented in `README.md`.

### 5) Provide usage examples
- Add examples for:
  - Color themes (`colors`).
  - Size/speed tweaks.
  - Preset + override.

### 6) QA + release notes
- Add a quick visual sanity check list in `README.md`.
- Note breaking changes (if any) and deprecations.
