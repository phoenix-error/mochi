# Changelog

> Completed features. Append new entries at the top.

## 2026-03-15

### Playground Page

**Commit:** `0f5ec8e`
**Route:** `/playground`

Added an interactive playground page to the web app with two sections:

- **Presets sidebar** (left): Grouped toast buttons — Basic (Default, Description), Status (Success, Error, Warning, Info), Async (Loading, Promise), Interactive (Action, Cancel, Custom JSX), plus Dismiss All. Each button has a colored type indicator dot with staggered entrance animations.

- **Custom builder card** (right): Full toast customizer with message/description/action text inputs, duration range slider (1–10s), type selector pills, visual position picker (mini viewport with animated toast indicators), Rich Colors and Close Button spring-animated toggles, and a Fire Toast button with flame icon.

**Test coverage:** 41 tests via Vitest + @testing-library/react covering all presets, text inputs, type selector, duration slider, position picker, toggles (on/off/toggle-back), and combined options.

**Files:**
- `apps/web/src/app/(main)/playground/page.tsx`
- `apps/web/src/app/globals.css` (range slider styles)
- `apps/web/src/components/nav.tsx` (added Playground link)
- `apps/web/src/__tests__/playground.test.tsx`
- `apps/web/src/__tests__/setup.ts`
- `apps/web/vitest.config.ts`
- `apps/web/tsconfig.test.json`

---

## 2026-03-05

### InstallCommand Component

**Commits:** `6b5e821`, `5ef277d`, `b76f8e6`

Added `InstallCommand` component with Typewriter animation from motion-plus. Supports npm/pnpm/yarn/bun tabs with animated command text and copy-to-clipboard. Integrated into homepage hero, replacing the static install button. Follow-up commit improved accessibility and error handling.

### Website Redesign

**Commit:** `7bba8e1`

Redesigned the marketing site with a Sileo-inspired layout and mocha color theme. Warm beige/brown palette, Inter + Geist Mono fonts, motion animations for hero and demo sections.
