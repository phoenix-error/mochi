# Current State

> What's happening right now. Update this as work progresses.

**Last updated:** 2026-03-15

## In Progress

_Nothing actively in progress._

## Recently Completed

- **Playground page** (2026-03-15): Two-column layout with grouped presets and custom builder card. 41 UI tests. Committed as `0f5ec8e`.
- **InstallCommand component** (2026-03-05): Typewriter animation with package manager tabs, copy-to-clipboard.
- **Website redesign** (2026-03-05): Sileo-inspired layout with mocha theme.

## Uncommitted Changes

The following files have unstaged modifications (pre-existing before playground work):
- Core mochi package: `index.tsx`, `assets.tsx`, `hooks.tsx`, `styles.css`, `types.ts`, `package.json`, `tsup.config.ts`
- Root configs: `.gitignore`, `AGENTS.md`, `tsconfig.json`, `turbo.json`
- Web app: `install-command.tsx`, `tsconfig.json`
- Untracked: `packages/mochi/__tests__/`, `packages/mochi/animation-wrappers/`, `packages/mochi-native/__tests__/`, `promotion/`, `docs/plans/`

## Known Issues

1. **Close button toggle** — The playground builder correctly passes `closeButton: true` to the toast API, but the mochi library may not render a visible close button. Needs investigation in `packages/mochi/index.tsx` (the `closeButton` prop is defined in types but not referenced in the rendering code).

2. **Toast auto-dismiss with builder** — Previously, builder toasts were passing `richColors: false` and `closeButton: false` explicitly, which may have interfered with toast lifecycle. Fixed by only passing these when `true`.

3. **Next.js tsconfig conflict** — Next.js 15 forces `jsx: "preserve"` in `tsconfig.json`, which breaks Vitest's JSX transform. Resolved with a separate `tsconfig.test.json` that sets `jsx: "react-jsx"`.

## Open Questions

- Should the mochi library implement per-toast `closeButton` rendering, or is it only a Toaster-level prop?
- What's the scope of the uncommitted mochi package changes? Are they ready to commit?
- Is the native package (`mochi-native`) in a working state?

## Planned Work

See `memory/prds/_index.md` for the full backlog. Key upcoming:
1. Blob animations (Three.js/CSS/Skia)
2. Toast edge offset refinement
3. Teaser video (Remotion)
