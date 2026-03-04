# Blob Animation Integration Design

## Overview

Integrate organic blob animations into the mochi toast library. Toasts keep their general rectangular layout but gain organic, morphing edges instead of sharp corners. The key visual moment is state transitions (loading→success, size changes, content updates) where the shape morphs fluidly like liquid reshaping itself.

## Animation Modes

A new `animation` prop on `Toaster` controls the rendering tier:

- **`"blob"`** — Full noise-driven organic edges with continuous idle wobble. Premium feel, heavier dependencies.
- **`"simple"`** (default) — CSS/Moti border-radius morphing between organic shapes on state transitions. Zero extra deps on web, Moti only on native.
- **`"none"`** — Current sharp-rectangle behavior.

## Architecture: Animation Strategy Pattern

Each mode provides a wrapper component that handles edge rendering, idle animation, state transitions, and enter/exit. The `Toaster` picks the wrapper based on the `animation` prop.

```typescript
type AnimationMode = "blob" | "simple" | "none"

type ToastAnimationWrapper = React.ComponentType<{
  children: React.ReactNode
  toast: ToastT
  state: "entering" | "idle" | "transitioning" | "exiting"
  dimensions: { width: number; height: number }
}>
```

Resolution:
- `"blob"` → `React.lazy(() => import('./blob-wrapper'))` (lazy-loads Three.js / Skia)
- `"simple"` → inline CSS border-radius / Moti borderRadius (no lazy needed)
- `"none"` → passthrough div/View

## Web Implementation

### Blob mode

- Three.js scene rendered as `<canvas>` behind toast content via `position: absolute`
- IcosahedronGeometry flattened to toast aspect ratio, Perlin noise vertex displacement on edges only (center flat for readability)
- Continuous idle wobble via `useFrame` loop (~2-3px amplitude)
- State transitions: spike `u_intensity` uniform, geometry interpolates to new target dimensions, then settle
- Enter: scale 0→1 with high noise intensity, settle to idle. Exit: intensity spike, scale→0, opacity fade
- Lazy-loaded with `<Suspense>` fallback to simple mode while Three.js loads
- Fragment shader samples toast background color as uniform for theme/variant matching

### Simple mode

- CSS `border-radius` with asymmetric values (e.g., `30% 70% 70% 30% / 30% 30% 70% 70%`)
- `transition: border-radius 0.6s ease, width 0.4s ease, height 0.4s ease`
- Border-radius values shift to a different organic shape during state transitions
- Enter/exit: existing CSS opacity + transform animations with organic border-radius applied
- No idle animation — static organic shape

### None mode

Current behavior unchanged, sharp `border-radius: 8px` rectangles.

## Native Implementation

### Foundation: Moti for all modes

Replace current raw reanimated animations with Moti throughout:
- `MotiView` wraps each toast for enter/exit/layout transitions
- `from`/`animate`/`exit` props handle mount/unmount animations
- Layout transitions use Moti's `transition` config

### Blob mode

- Skia `<Canvas>` overlay positioned absolutely over the toast area
- Simplex noise displaces control points around toast rectangle perimeter
- `@georgedoescode/spline` interpolates control points into a smooth `<Path>` in Skia
- Continuous idle wobble via Skia's `useClockValue`
- State transitions: target control points update, noise-driven path morphs to new shape (Moti handles dimensions, Skia handles edges)
- Enter: control points start clustered at center, expand outward with high noise amplitude. Exit: collapse inward, Moti fades opacity
- Toast content rendered as regular React Native views on top of Skia canvas via `MotiView`

### Simple mode

- Moti animates `borderRadius` between asymmetric organic values on state transitions
- Enter: `from={{ opacity: 0, scale: 0.8 }}` / `animate={{ opacity: 1, scale: 1 }}`
- Exit: `exit={{ opacity: 0, scale: 0.8 }}`

### None mode

Moti for basic enter/exit (replacing raw reanimated), sharp `borderRadius`, no morphing.

## Dependencies & Bundle Impact

### Web

| Mode | New deps | Bundle impact |
|------|----------|---------------|
| blob | `three`, `@react-three/fiber`, `simplex-noise` | ~150KB (lazy-loaded) |
| simple | none | 0KB (pure CSS) |
| none | none | 0KB |

Three.js deps as optional peer dependencies. Lazy import fails gracefully to simple mode if not installed.

### Native

| Mode | New deps | Bundle impact |
|------|----------|---------------|
| blob | `@shopify/react-native-skia`, `moti`, `simplex-noise`, `@georgedoescode/spline` | Skia ~2MB native, JS ~15KB |
| simple | `moti` | ~8KB |
| none | `moti` | ~8KB |

- `moti` becomes required peer dep (replaces raw reanimated usage)
- `@shopify/react-native-skia`, `simplex-noise`, `@georgedoescode/spline` are optional peer deps for blob mode

### Peer dep config

Web:
```json
{
  "peerDependencies": {
    "react": "^18 || ^19",
    "react-dom": "^18 || ^19",
    "three": ">=0.147",
    "@react-three/fiber": ">=8"
  },
  "peerDependenciesMeta": {
    "three": { "optional": true },
    "@react-three/fiber": { "optional": true }
  }
}
```

Native:
```json
{
  "peerDependencies": {
    "moti": ">=0.25",
    "@shopify/react-native-skia": ">=0.1"
  },
  "peerDependenciesMeta": {
    "@shopify/react-native-skia": { "optional": true }
  }
}
```

## API Surface Changes

```typescript
type ToasterProps = {
  // ... existing props unchanged
  animation?: "blob" | "simple" | "none"  // default: "simple"
}
```

All existing toast APIs unchanged: `toast()`, `toast.success()`, `toast.promise()`, dismiss, swipe, positioning, theming. The animation mode is purely a rendering concern.

## Testing Strategy (TDD)

- Animation strategies unit tested: noise point generation, path output, dimension interpolation
- Visual rendering via snapshot tests per mode
- State transition logic tested independently from rendering
- Moti/Three.js mocked in unit tests
- Integration tests in example apps
