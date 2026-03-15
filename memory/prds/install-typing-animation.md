# PRD: Install Typing Animation

**Status:** done
**Date:** 2026-03-05
**Design doc:** `docs/plans/2026-03-05-install-typing-animation.md`

## Goal

Animated typing effect for the install command on the homepage, with tabs for npm/pnpm/yarn/bun.

## Implementation

- `InstallCommand` component in `apps/web/src/components/install-command.tsx`
- Uses `Typewriter` from `motion-plus` for animated text
- Tab switching between package managers
- Copy-to-clipboard with toast feedback
- Integrated into homepage hero section
