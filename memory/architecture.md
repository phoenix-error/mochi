# Architecture

> Key technical decisions and system design. Update this when structural decisions are made.

## Monorepo Structure

```
mochi/
├── packages/
│   ├── mochi/           # Web toast library (React)
│   └── mochi-native/    # React Native toast library
├── apps/
│   ├── web/             # Next.js 15 marketing & docs site
│   ├── native/          # Expo React Native demo app
│   └── docs/            # Documentation site
├── docs/plans/          # Design docs and implementation plans
├── memory/              # Persistent context for AI agents
└── promotion/           # Video/promotional content
```

## Tooling

| Concern | Tool | Notes |
|---------|------|-------|
| Monorepo | pnpm 9.15 workspaces | `pnpm-workspace.yaml` at root |
| Task runner | Turborepo 2.3 | Build/dev/lint/clean pipelines |
| TypeScript | 5.7, strict mode | Target ES2020, module ESNext |
| Linting/formatting | Ultracite 7.2.3 (Biome 2.4) | `pnpm dlx ultracite fix` before commits |
| Bundler (packages) | tsup | Dual CJS + ESM output |
| Web framework | Next.js 15, App Router | MDX for docs, Tailwind CSS 4 |
| Animations (web) | motion 12, motion-plus 1.5 | Spring physics, Typewriter |
| Animations (native) | Reanimated 3, Moti | Gesture Handler for swipe |
| Testing | Vitest 4, @testing-library/react | jsdom environment |

## Core Library (packages/mochi)

### Observer Pattern

`state.ts` implements a pub/sub `Observer` class (`ToastState`) that:
- Manages toast lifecycle (create, update, dismiss)
- Notifies subscribers (the `<Toaster>` component) on changes
- Exposes the imperative `toast()` API via `Object.assign`

### Toast Rendering

`index.tsx` contains two main components:

**`MochiToast`** — individual toast:
- SVG-based with `feGaussianBlur` + `feColorMatrix` for gooey/blob effect
- Dual-layer header system for smooth state transitions (e.g., loading → success)
- Auto-expand/collapse timing (Sileo-style): expand at ~100ms, collapse at duration - 2s
- Swipe-to-dismiss via pointer events
- ResizeObserver for dynamic content measurement
- Timer pauses when: toast is expanded, user is interacting, document is hidden

**`Toaster`** — viewport container:
- Renders one `<section>` per active position (supports per-toast position overrides)
- Manages stack layout: collapsed (scaled + offset) vs expanded
- Theme resolution (light/dark/system)
- Spring animations for all transitions

### Key Constants

- Toast lifetime: 4000ms
- Exit animation: 600ms
- Spring: bounce 0.25, duration 600ms
- Stack gap: 18px collapsed, 12px expanded
- Toast width: ~350px, base height: ~40px

### Toast API

```ts
toast(message, options?)           // default toast
toast.success(message, options?)   // green checkmark
toast.error(message, options?)     // red X
toast.warning(message, options?)   // orange alert
toast.info(message, options?)      // blue info
toast.loading(message, options?)   // spinner, no auto-dismiss
toast.promise(promise, config)     // loading → success/error
toast.custom(jsx, options?)        // arbitrary JSX
toast.dismiss(id?)                 // dismiss one or all
```

**Per-toast options:** `duration`, `position`, `description`, `action`, `cancel`, `icon`, `richColors`, `closeButton`, `dismissible`, `className`, `classNames`, `style`, `onDismiss`, `onAutoClose`

**Toaster props:** `position`, `theme`, `color`, `duration`, `expand`, `richColors`, `closeButton`, `offset`, `mobileOffset`, `gap`, `visibleToasts`, `dir`, `hotkey`, `icons`, `roundness`, `fill`

## Native Library (packages/mochi-native)

Mirrors the web API. Uses Reanimated 3 for animations, Gesture Handler for swipe, react-native-svg for SVG rendering. Moti integration for layout animations is in progress.

## Web App (apps/web)

### Design System

Mocha theme with CSS custom properties:
- `--background: #ece0d1` (light beige)
- `--foreground: #2c1a0e` (dark brown)
- `--accent: #dfd0be` (light tan)
- `--muted-foreground: #7a5f48` (muted brown)

Fonts: Inter (sans), Geist Mono (mono). Tailwind CSS 4 with `@theme inline`.

### Routes

- `/` — Homepage (hero, install command, demo buttons)
- `/playground` — Interactive toast playground with presets and custom builder
- `/docs` — Getting started (MDX)
- `/docs/api` — toast() API reference
- `/docs/api/toaster` — Toaster component reference
- `/docs/styling` — Styling guide

## Decisions Log

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-03-04 | Observer pattern for toast state | Decouples imperative API from React rendering; allows multiple Toasters |
| 2026-03-04 | SVG blur filter for gooey effect | Pure CSS can't achieve organic blob morphing; GPU-accelerated |
| 2026-03-05 | motion-plus for Typewriter | Lightweight, well-integrated with existing motion library |
| 2026-03-05 | Mocha color theme | Distinctive brand identity, warm and approachable |
| 2026-03-15 | Vitest + testing-library for web tests | Consistent with package tests; fast jsdom environment |
| 2026-03-15 | Separate tsconfig.test.json | Next.js forces jsx: "preserve" which breaks Vite; test config overrides to react-jsx |
