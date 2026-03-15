# Fix Toast Edge Offset Using Positional Insets

## Problem

The `[data-mochi-viewport]` uses `padding` to create a gap between toasts and screen edges. However, toast children are `position: absolute` with `top: 0` / `bottom: 0`, which anchors to the padding edge — making padding ineffective.

## Solution

Replace `padding` with direct `top`/`right`/`bottom`/`left` insets on the viewport, controlled by a `--mochi-offset` CSS variable.

## Changes

### CSS (`styles.css`)

- Remove `padding` and `max-width` from `[data-mochi-viewport]`
- Add `--mochi-offset: 1.25rem` default
- Update positional rules to use `var(--mochi-offset)` instead of `0`

### JS (`index.tsx`)

- `viewportStyle`: map `offset` prop to `top`/`right`/`bottom`/`left` inline styles instead of `padding*`

### Unchanged

- Toast absolute positioning, gap, animations, transforms
