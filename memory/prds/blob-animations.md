# PRD: Organic Toast Edges (Blob Animations)

**Status:** planned
**Date:** 2026-03-04
**Updated:** 2026-03-15

## Goal

Replace the default toast edge treatment with organic, wobbly edges that continuously morph like a coastline. The toast shape and content layout remain unchanged — only the outline wobbles ±4px from the true border.

## Animation Modes

New `animation` prop on `<Toaster>` (and per-toast override):

| Mode | Description | Default? |
|------|-------------|----------|
| `"organic"` | Wobbly SVG path edges with simplex noise | Yes (new default) |
| `"gooey"` | Current SVG filter approach (`feGaussianBlur` + `feColorMatrix`) | Opt-in fallback |
| `"none"` | Sharp rectangles, no edge effects | Opt-in |

```tsx
<Toaster animation="organic" />  // default
<Toaster animation="gooey" />    // current behavior
<Toaster animation="none" />     // clean rectangles

toast.success("Done", { animation: "gooey" })  // per-toast override
```

## Visual Specification

- **Shape:** Toast outline is an SVG `<path>` instead of `<rect>`, displaced ±4px from the true border using 2D simplex noise
- **Texture:** Coastline-like — many small undulations, not smooth sine waves
- **Corners:** Wobble applies uniformly including at rounded corners (respects `roundness` prop)
- **Fill:** Same theme-aware background fill, just with organic boundary
- **Shadow:** None
- **Content clipping:** Content uses the original rectangular bounds (safe zone), not the wobbly edge

## Animation Lifecycle

| Phase | Wobble behavior |
|-------|----------------|
| **Enter** | Ramps up slowly from zero to calm idle intensity |
| **Idle** | Continuous calm wobble, 2-3 second full morph cycle |
| **Mouse proximity** | Wobble intensifies locally near cursor (see below). **Topmost toast only.** |
| **Pre-exit** | Wobble calms down (approaches zero) before toast dismisses |
| **Exit** | Disappears with the toast |
| **Loading** | Same as idle (no special treatment) |

## Mouse Proximity Effect

- Activates when cursor is within **50px** of the toast boundary (outside or inside)
- **Topmost toast only** — other stacked toasts just do calm ambient wobble
- **Localized:** Only the section of the border nearest the cursor intensifies, like poking a water surface
- Intensity falls off with distance from cursor

## Reduced Motion

Cascade fallback when `prefers-reduced-motion` is enabled:

```
organic → gooey → none
```

- If `animation="organic"` and reduced motion is on → render as `"gooey"`
- If `animation="gooey"` and reduced motion is on → render as `"none"`

## Implementation Approach

- **SVG path animation:** Replace `<motion.rect>` with `<motion.path>` (or raw `<path>` with rAF)
- **Noise:** `simplex-noise` package (~2KB gzipped) for 2D noise generation
- **No Three.js** — pure SVG. If SVG approach proves insufficient, revisit Three.js as escape hatch
- **rAF loop:** `requestAnimationFrame` drives continuous wobble for all visible toasts
- **Mouse tracking:** Single `pointermove` listener on the toast container, coordinates passed to topmost toast's wobble function

## Scope

### In scope
- SVG path-based organic wobble for web (`packages/mochi`)
- `animation` prop on `<Toaster>` and per-toast override
- `simplex-noise` dependency
- Mouse proximity effect (topmost toast only)
- Full lifecycle animation (ramp up → idle → proximity → calm → exit)
- `prefers-reduced-motion` cascade
- Existing gooey filter preserved as opt-in

### Out of scope
- Native implementation (`mochi-native` / Skia)
- Three.js integration
- CSS-only `"simple"` mode (removed from spec)

## Open Questions

_All resolved as of 2026-03-15._
