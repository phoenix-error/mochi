# PRD: Playground Page

**Status:** done
**Date:** 2026-03-15
**Route:** `/playground`

## Goal

Interactive page where users can try every toast variant and build custom toasts with full control over options.

## Requirements

- Preset toast buttons grouped by category (Basic, Status, Async, Interactive)
- Custom builder with controls for: message, description, action button, duration, type, position, rich colors, close button
- Two-column layout: presets on left (sticky sidebar), builder card on right
- Stacks vertically on mobile
- Visual position picker (mini viewport with animated indicators)
- Spring-animated toggle switches
- Custom-styled range slider for duration
- Fire Toast button with flame icon

## Implementation

- Route: `apps/web/src/app/(main)/playground/page.tsx`
- Nav link added to `apps/web/src/components/nav.tsx`
- Custom range slider CSS in `apps/web/src/app/globals.css`
- 41 UI tests in `apps/web/src/__tests__/playground.test.tsx`
- Test setup: vitest + @testing-library/react + jsdom

## Known Issues

- Close button toggle passes `closeButton: true` correctly but the mochi library may not render the close button (needs investigation in the toast component)
