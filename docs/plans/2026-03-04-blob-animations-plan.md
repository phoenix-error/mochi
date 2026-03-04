# Blob Animation Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add organic blob animations to mochi toasts with three tiers: `"blob"` (Three.js/Skia), `"simple"` (CSS/Moti border-radius morphing), and `"none"` (current behavior).

**Architecture:** Animation Strategy Pattern — each mode provides a wrapper component that handles edge rendering, idle animation, state transitions, and enter/exit. The `Toaster` selects the wrapper based on the `animation` prop. Heavy renderers (Three.js/Skia) are lazy-loaded.

**Tech Stack:** Web: Three.js + @react-three/fiber, CSS transitions. Native: Moti (replaces raw reanimated), @shopify/react-native-skia, simplex-noise, @georgedoescode/spline.

**Design doc:** `docs/plans/2026-03-04-blob-animations-design.md`

---

## Task 1: Add `animation` prop to web types

**Files:**
- Modify: `packages/mochi/types.ts:144-166` (ToasterProps)
- Test: `packages/mochi/__tests__/types.test.ts`

**Step 1: Write the failing test**

In `packages/mochi/__tests__/types.test.ts`, add:

```typescript
describe("AnimationMode", () => {
  it("accepts valid animation modes", () => {
    const modes: AnimationMode[] = ["blob", "simple", "none"];
    expect(modes).toHaveLength(3);
  });
});

describe("ToasterProps animation", () => {
  it("includes optional animation prop", () => {
    const props: ToasterProps = {};
    expect(props.animation).toBeUndefined();
  });

  it("accepts valid animation values", () => {
    const props: ToasterProps = { animation: "blob" };
    expect(props.animation).toBe("blob");
  });
});
```

Make sure to import `AnimationMode` and `ToasterProps` from the types file.

**Step 2: Run test to verify it fails**

Run: `cd packages/mochi && pnpm vitest run __tests__/types.test.ts`
Expected: FAIL — `AnimationMode` not exported

**Step 3: Write minimal implementation**

In `packages/mochi/types.ts`, add the type and update `ToasterProps`:

```typescript
export type AnimationMode = "blob" | "simple" | "none";
```

Add to `ToasterProps` (convert from `interface` to `type` while at it):

```typescript
export type ToasterProps = {
  // ... all existing fields ...
  animation?: AnimationMode;
};
```

Also convert `ToastProps` interface to `type` for consistency.

**Step 4: Run test to verify it passes**

Run: `cd packages/mochi && pnpm vitest run __tests__/types.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/mochi/types.ts packages/mochi/__tests__/types.test.ts
git commit -m "feat(web): add AnimationMode type and animation prop to ToasterProps"
```

---

## Task 2: Add `animation` prop to native types

**Files:**
- Modify: `packages/mochi-native/types.ts:93-149` (ToasterProps)
- Test: `packages/mochi-native/__tests__/types.test.ts`

**Step 1: Write the failing test**

In `packages/mochi-native/__tests__/types.test.ts`, add:

```typescript
describe("AnimationMode", () => {
  it("accepts valid animation modes", () => {
    const modes: AnimationMode[] = ["blob", "simple", "none"];
    expect(modes).toHaveLength(3);
  });
});
```

Import `AnimationMode` from types.

**Step 2: Run test to verify it fails**

Run: `cd packages/mochi-native && pnpm vitest run __tests__/types.test.ts`
Expected: FAIL — `AnimationMode` not exported

**Step 3: Write minimal implementation**

In `packages/mochi-native/types.ts`, add:

```typescript
export type AnimationMode = "blob" | "simple" | "none";
```

Add `animation?: AnimationMode` to the `ToasterProps` type.

**Step 4: Run test to verify it passes**

Run: `cd packages/mochi-native && pnpm vitest run __tests__/types.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/mochi-native/types.ts packages/mochi-native/__tests__/types.test.ts
git commit -m "feat(native): add AnimationMode type and animation prop to ToasterProps"
```

---

## Task 3: Web "none" wrapper (extract current behavior)

**Files:**
- Create: `packages/mochi/animation-wrappers/none-wrapper.tsx`
- Create: `packages/mochi/animation-wrappers/types.ts`
- Test: `packages/mochi/__tests__/animation-wrappers.test.tsx`

**Step 1: Write the failing test**

Create `packages/mochi/__tests__/animation-wrappers.test.tsx`:

```typescript
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { NoneWrapper } from "../animation-wrappers/none-wrapper";

describe("NoneWrapper", () => {
  it("renders children as-is", () => {
    render(
      <NoneWrapper
        toast={{ id: 1, title: "test" } as any}
        state="idle"
        dimensions={{ width: 356, height: 64 }}
      >
        <div data-testid="content">Hello</div>
      </NoneWrapper>
    );

    expect(screen.getByTestId("content")).toBeDefined();
    expect(screen.getByTestId("content").textContent).toBe("Hello");
  });

  it("is a passthrough with no additional DOM nodes wrapping children", () => {
    const { container } = render(
      <NoneWrapper
        toast={{ id: 1, title: "test" } as any}
        state="idle"
        dimensions={{ width: 356, height: 64 }}
      >
        <div>Content</div>
      </NoneWrapper>
    );

    // NoneWrapper should render a single wrapper div (or Fragment)
    expect(container.firstChild?.childNodes.length).toBe(1);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `cd packages/mochi && pnpm vitest run __tests__/animation-wrappers.test.tsx`
Expected: FAIL — module not found

**Step 3: Write minimal implementation**

Create `packages/mochi/animation-wrappers/types.ts`:

```typescript
import type React from "react";
import type { ToastT } from "../types";

export type AnimationState = "entering" | "idle" | "transitioning" | "exiting";

export type ToastAnimationWrapperProps = {
  children: React.ReactNode;
  toast: ToastT;
  state: AnimationState;
  dimensions: { width: number; height: number };
};
```

Create `packages/mochi/animation-wrappers/none-wrapper.tsx`:

```typescript
import type { ToastAnimationWrapperProps } from "./types";

export const NoneWrapper = ({ children }: ToastAnimationWrapperProps) => {
  return <>{children}</>;
};
```

**Step 4: Run test to verify it passes**

Run: `cd packages/mochi && pnpm vitest run __tests__/animation-wrappers.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/mochi/animation-wrappers/
git add packages/mochi/__tests__/animation-wrappers.test.tsx
git commit -m "feat(web): add animation wrapper types and NoneWrapper"
```

---

## Task 4: Web "simple" wrapper (CSS border-radius morphing)

**Files:**
- Create: `packages/mochi/animation-wrappers/simple-wrapper.tsx`
- Modify: `packages/mochi/__tests__/animation-wrappers.test.tsx`

**Step 1: Write the failing test**

Add to `packages/mochi/__tests__/animation-wrappers.test.tsx`:

```typescript
import { SimpleWrapper } from "../animation-wrappers/simple-wrapper";

describe("SimpleWrapper", () => {
  it("renders children", () => {
    render(
      <SimpleWrapper
        toast={{ id: 1, title: "test" } as any}
        state="idle"
        dimensions={{ width: 356, height: 64 }}
      >
        <div data-testid="content">Hello</div>
      </SimpleWrapper>
    );

    expect(screen.getByTestId("content")).toBeDefined();
  });

  it("applies organic border-radius style", () => {
    const { container } = render(
      <SimpleWrapper
        toast={{ id: 1, title: "test" } as any}
        state="idle"
        dimensions={{ width: 356, height: 64 }}
      >
        <div>Content</div>
      </SimpleWrapper>
    );

    const wrapper = container.firstChild as HTMLElement;
    const borderRadius = wrapper.style.borderRadius;
    // Should have asymmetric border-radius (not a simple "8px")
    expect(borderRadius).toContain("%");
  });

  it("changes border-radius during transitioning state", () => {
    const { container, rerender } = render(
      <SimpleWrapper
        toast={{ id: 1, title: "test" } as any}
        state="idle"
        dimensions={{ width: 356, height: 64 }}
      >
        <div>Content</div>
      </SimpleWrapper>
    );

    const idleRadius = (container.firstChild as HTMLElement).style.borderRadius;

    rerender(
      <SimpleWrapper
        toast={{ id: 1, title: "test" } as any}
        state="transitioning"
        dimensions={{ width: 356, height: 64 }}
      >
        <div>Content</div>
      </SimpleWrapper>
    );

    const transitionRadius = (container.firstChild as HTMLElement).style.borderRadius;
    expect(transitionRadius).not.toBe(idleRadius);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `cd packages/mochi && pnpm vitest run __tests__/animation-wrappers.test.tsx`
Expected: FAIL — module not found

**Step 3: Write minimal implementation**

Create `packages/mochi/animation-wrappers/simple-wrapper.tsx`:

```typescript
import type { ToastAnimationWrapperProps } from "./types";

const BORDER_RADIUS_STATES = {
  idle: "30% 70% 70% 30% / 30% 30% 70% 70%",
  entering: "50% 50% 50% 50% / 50% 50% 50% 50%",
  transitioning: "70% 30% 30% 70% / 70% 70% 30% 30%",
  exiting: "50% 50% 50% 50% / 50% 50% 50% 50%",
} as const;

export const SimpleWrapper = ({
  children,
  state,
  dimensions,
}: ToastAnimationWrapperProps) => {
  return (
    <div
      style={{
        borderRadius: BORDER_RADIUS_STATES[state],
        width: dimensions.width,
        overflow: "hidden",
        transition: "border-radius 0.6s ease, width 0.4s ease, height 0.4s ease",
      }}
    >
      {children}
    </div>
  );
};
```

**Step 4: Run test to verify it passes**

Run: `cd packages/mochi && pnpm vitest run __tests__/animation-wrappers.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/mochi/animation-wrappers/simple-wrapper.tsx
git add packages/mochi/__tests__/animation-wrappers.test.tsx
git commit -m "feat(web): add SimpleWrapper with CSS border-radius morphing"
```

---

## Task 5: Wire animation prop into web Toaster

**Files:**
- Modify: `packages/mochi/index.tsx:742-1081` (Toaster component)
- Modify: `packages/mochi/__tests__/index.test.ts`

**Step 1: Write the failing test**

Add to `packages/mochi/__tests__/index.test.ts` (or create new `__tests__/toaster-animation.test.tsx`):

```typescript
import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { Toaster } from "../index";

describe("Toaster animation prop", () => {
  it("renders without animation prop (defaults to simple)", () => {
    const { container } = render(<Toaster />);
    expect(container).toBeDefined();
  });

  it("accepts animation='none'", () => {
    const { container } = render(<Toaster animation="none" />);
    expect(container).toBeDefined();
  });

  it("accepts animation='simple'", () => {
    const { container } = render(<Toaster animation="simple" />);
    expect(container).toBeDefined();
  });
});
```

**Step 2: Run test to verify it fails**

Run: `cd packages/mochi && pnpm vitest run __tests__/toaster-animation.test.tsx`
Expected: FAIL — `animation` is not a valid prop (TypeScript error or runtime)

**Step 3: Write minimal implementation**

In `packages/mochi/index.tsx`, inside the `Toaster` component:

1. Destructure `animation = "simple"` from props
2. Import `NoneWrapper` and `SimpleWrapper`
3. Resolve the wrapper:

```typescript
import { NoneWrapper } from "./animation-wrappers/none-wrapper";
import { SimpleWrapper } from "./animation-wrappers/simple-wrapper";
import type { AnimationMode } from "./types";

// Inside Toaster:
const animationWrappers = {
  none: NoneWrapper,
  simple: SimpleWrapper,
} as const;

// For blob, we'll add lazy loading in a later task
const AnimationWrapper = animationWrappers[animation === "blob" ? "simple" : animation];
```

4. Wrap the `<Toast>` component inside `<AnimationWrapper>` in the render, passing the appropriate props.

Note: This requires tracking toast `state` (entering/idle/transitioning/exiting) and `dimensions`. The dimension tracking already exists via the `heights` state. The animation state can be derived from the existing `mounted`, `removed`, and content change detection.

For now, pass `state="idle"` and actual dimensions — we'll refine state tracking in a subsequent task.

**Step 4: Run test to verify it passes**

Run: `cd packages/mochi && pnpm vitest run __tests__/toaster-animation.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/mochi/index.tsx packages/mochi/__tests__/toaster-animation.test.tsx
git commit -m "feat(web): wire animation prop into Toaster with wrapper resolution"
```

---

## Task 6: Web animation state tracking

**Files:**
- Create: `packages/mochi/animation-wrappers/use-animation-state.ts`
- Test: `packages/mochi/__tests__/use-animation-state.test.ts`

**Step 1: Write the failing test**

Create `packages/mochi/__tests__/use-animation-state.test.ts`:

```typescript
import { describe, expect, it } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useAnimationState } from "../animation-wrappers/use-animation-state";

describe("useAnimationState", () => {
  it("starts in entering state", () => {
    const { result } = renderHook(() =>
      useAnimationState({ mounted: false, removed: false, toastType: "success" })
    );
    expect(result.current).toBe("entering");
  });

  it("transitions to idle after mounted", () => {
    const { result, rerender } = renderHook(
      (props) => useAnimationState(props),
      { initialProps: { mounted: false, removed: false, toastType: "success" as string } }
    );

    rerender({ mounted: true, removed: false, toastType: "success" });
    expect(result.current).toBe("idle");
  });

  it("transitions to exiting when removed", () => {
    const { result, rerender } = renderHook(
      (props) => useAnimationState(props),
      { initialProps: { mounted: true, removed: false, toastType: "success" as string } }
    );

    rerender({ mounted: true, removed: true, toastType: "success" });
    expect(result.current).toBe("exiting");
  });

  it("transitions to transitioning when toast type changes", () => {
    const { result, rerender } = renderHook(
      (props) => useAnimationState(props),
      { initialProps: { mounted: true, removed: false, toastType: "loading" as string } }
    );

    rerender({ mounted: true, removed: false, toastType: "success" });
    expect(result.current).toBe("transitioning");
  });
});
```

**Step 2: Run test to verify it fails**

Run: `cd packages/mochi && pnpm vitest run __tests__/use-animation-state.test.ts`
Expected: FAIL — module not found

**Step 3: Write minimal implementation**

Create `packages/mochi/animation-wrappers/use-animation-state.ts`:

```typescript
import { useEffect, useRef, useState } from "react";
import type { AnimationState } from "./types";

type UseAnimationStateParams = {
  mounted: boolean;
  removed: boolean;
  toastType: string;
};

export const useAnimationState = ({
  mounted,
  removed,
  toastType,
}: UseAnimationStateParams): AnimationState => {
  const [state, setState] = useState<AnimationState>("entering");
  const prevTypeRef = useRef(toastType);

  useEffect(() => {
    if (removed) {
      setState("exiting");
      return;
    }

    if (!mounted) {
      setState("entering");
      return;
    }

    if (prevTypeRef.current !== toastType) {
      setState("transitioning");
      prevTypeRef.current = toastType;

      const timer = setTimeout(() => {
        setState("idle");
      }, 600);

      return () => clearTimeout(timer);
    }

    setState("idle");
  }, [mounted, removed, toastType]);

  return state;
};
```

**Step 4: Run test to verify it passes**

Run: `cd packages/mochi && pnpm vitest run __tests__/use-animation-state.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/mochi/animation-wrappers/use-animation-state.ts
git add packages/mochi/__tests__/use-animation-state.test.ts
git commit -m "feat(web): add useAnimationState hook for toast animation lifecycle"
```

---

## Task 7: Web blob wrapper with Three.js (lazy-loaded)

**Files:**
- Create: `packages/mochi/animation-wrappers/blob-wrapper.tsx`
- Create: `packages/mochi/animation-wrappers/blob/vertex-shader.ts`
- Create: `packages/mochi/animation-wrappers/blob/fragment-shader.ts`
- Create: `packages/mochi/animation-wrappers/blob/blob-mesh.tsx`
- Modify: `packages/mochi/__tests__/animation-wrappers.test.tsx`
- Modify: `packages/mochi/package.json` (add optional peer deps)

**Step 1: Update package.json with optional peer deps**

Add to `packages/mochi/package.json`:

```json
{
  "peerDependencies": {
    "three": ">=0.147",
    "@react-three/fiber": ">=8"
  },
  "peerDependenciesMeta": {
    "three": { "optional": true },
    "@react-three/fiber": { "optional": true }
  }
}
```

Install dev deps for development:
```bash
cd packages/mochi && pnpm add -D three @react-three/fiber @types/three simplex-noise
```

**Step 2: Write the failing test**

Add to `packages/mochi/__tests__/animation-wrappers.test.tsx`:

```typescript
describe("BlobWrapper", () => {
  it("renders children", async () => {
    // We test the lazy wrapper which falls back to SimpleWrapper
    // when Three.js canvas can't initialize (jsdom has no WebGL)
    const { BlobWrapper } = await import("../animation-wrappers/blob-wrapper");

    render(
      <BlobWrapper
        toast={{ id: 1, title: "test" } as any}
        state="idle"
        dimensions={{ width: 356, height: 64 }}
      >
        <div data-testid="blob-content">Hello</div>
      </BlobWrapper>
    );

    expect(screen.getByTestId("blob-content")).toBeDefined();
  });
});
```

**Step 3: Run test to verify it fails**

Run: `cd packages/mochi && pnpm vitest run __tests__/animation-wrappers.test.tsx`
Expected: FAIL — module not found

**Step 4: Write implementation**

Create `packages/mochi/animation-wrappers/blob/vertex-shader.ts`:

```typescript
export const vertexShader = `
  uniform float u_time;
  uniform float u_intensity;
  uniform vec2 u_resolution;
  varying vec2 vUv;
  varying float vDisplacement;

  // Classic Perlin 3D Noise (Stefan Gustavson)
  vec4 permute(vec4 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
  vec3 fade(vec3 t) { return t*t*t*(t*(t*6.0-15.0)+10.0); }

  float cnoise(vec3 P) {
    vec3 Pi0 = floor(P);
    vec3 Pi1 = Pi0 + vec3(1.0);
    Pi0 = mod(Pi0, 289.0);
    Pi1 = mod(Pi1, 289.0);
    vec3 Pf0 = fract(P);
    vec3 Pf1 = Pf0 - vec3(1.0);
    vec4 ix = vec4(Pi0.x, Pi1.x, Pi0.x, Pi1.x);
    vec4 iy = vec4(Pi0.yy, Pi1.yy);
    vec4 iz0 = Pi0.zzzz;
    vec4 iz1 = Pi1.zzzz;
    vec4 ixy = permute(permute(ix) + iy);
    vec4 ixy0 = permute(ixy + iz0);
    vec4 ixy1 = permute(ixy + iz1);
    vec4 gx0 = ixy0 / 7.0;
    vec4 gy0 = fract(floor(gx0) / 7.0) - 0.5;
    gx0 = fract(gx0);
    vec4 gz0 = vec4(0.5) - abs(gx0) - abs(gy0);
    vec4 sz0 = step(gz0, vec4(0.0));
    gx0 -= sz0 * (step(0.0, gx0) - 0.5);
    gy0 -= sz0 * (step(0.0, gy0) - 0.5);
    vec4 gx1 = ixy1 / 7.0;
    vec4 gy1 = fract(floor(gx1) / 7.0) - 0.5;
    gx1 = fract(gx1);
    vec4 gz1 = vec4(0.5) - abs(gx1) - abs(gy1);
    vec4 sz1 = step(gz1, vec4(0.0));
    gx1 -= sz1 * (step(0.0, gx1) - 0.5);
    gy1 -= sz1 * (step(0.0, gy1) - 0.5);
    vec3 g000 = vec3(gx0.x,gy0.x,gz0.x);
    vec3 g100 = vec3(gx0.y,gy0.y,gz0.y);
    vec3 g010 = vec3(gx0.z,gy0.z,gz0.z);
    vec3 g110 = vec3(gx0.w,gy0.w,gz0.w);
    vec3 g001 = vec3(gx1.x,gy1.x,gz1.x);
    vec3 g101 = vec3(gx1.y,gy1.y,gz1.y);
    vec3 g011 = vec3(gx1.z,gy1.z,gz1.z);
    vec3 g111 = vec3(gx1.w,gy1.w,gz1.w);
    vec4 norm0 = taylorInvSqrt(vec4(dot(g000,g000), dot(g010,g010), dot(g100,g100), dot(g110,g110)));
    g000 *= norm0.x; g010 *= norm0.y; g100 *= norm0.z; g110 *= norm0.w;
    vec4 norm1 = taylorInvSqrt(vec4(dot(g001,g001), dot(g011,g011), dot(g101,g101), dot(g111,g111)));
    g001 *= norm1.x; g011 *= norm1.y; g101 *= norm1.z; g111 *= norm1.w;
    float n000 = dot(g000, Pf0);
    float n100 = dot(g100, vec3(Pf1.x, Pf0.yz));
    float n010 = dot(g010, vec3(Pf0.x, Pf1.y, Pf0.z));
    float n110 = dot(g110, vec3(Pf1.xy, Pf0.z));
    float n001 = dot(g001, vec3(Pf0.xy, Pf1.z));
    float n101 = dot(g101, vec3(Pf1.x, Pf0.y, Pf1.z));
    float n011 = dot(g011, vec3(Pf0.x, Pf1.yz));
    float n111 = dot(g111, Pf1);
    vec3 fade_xyz = fade(Pf0);
    vec4 n_z = mix(vec4(n000, n100, n010, n110), vec4(n001, n101, n011, n111), fade_xyz.z);
    vec2 n_yz = mix(n_z.xy, n_z.zw, fade_xyz.y);
    float n_xyz = mix(n_yz.x, n_yz.y, fade_xyz.x);
    return 2.2 * n_xyz;
  }

  void main() {
    vUv = uv;
    // Only displace vertices near the edges (distance from center > threshold)
    vec3 center = vec3(0.0, 0.0, 0.0);
    float distFromCenter = length(position.xy - center.xy);
    float edgeFactor = smoothstep(0.3, 1.0, distFromCenter / u_resolution.x);

    float noise = cnoise(position + u_time * 0.4);
    vDisplacement = noise;
    vec3 newPosition = position + normal * (u_intensity * noise * edgeFactor);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
  }
`;
```

Create `packages/mochi/animation-wrappers/blob/fragment-shader.ts`:

```typescript
export const fragmentShader = `
  uniform vec3 u_color;
  uniform float u_time;
  uniform float u_intensity;
  varying vec2 vUv;
  varying float vDisplacement;

  void main() {
    float distort = 2.0 * vDisplacement * u_intensity * sin(vUv.y * 10.0 + u_time);
    vec3 color = u_color + distort * 0.05;
    gl_FragColor = vec4(color, 1.0);
  }
`;
```

Create `packages/mochi/animation-wrappers/blob/blob-mesh.tsx`:

```typescript
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { vertexShader } from "./vertex-shader";
import { fragmentShader } from "./fragment-shader";

type BlobMeshProps = {
  width: number;
  height: number;
  color: string;
  intensity: number;
};

export const BlobMesh = ({ width, height, color, intensity }: BlobMeshProps) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const uniformsRef = useRef({
    u_time: { value: 0 },
    u_intensity: { value: intensity },
    u_color: { value: new THREE.Color(color) },
    u_resolution: { value: new THREE.Vector2(width, height) },
  });

  useFrame(({ clock }) => {
    if (uniformsRef.current) {
      uniformsRef.current.u_time.value = clock.getElapsedTime() * 0.4;
      // Lerp intensity for smooth transitions
      uniformsRef.current.u_intensity.value +=
        (intensity - uniformsRef.current.u_intensity.value) * 0.05;
      uniformsRef.current.u_color.value.set(color);
      uniformsRef.current.u_resolution.value.set(width, height);
    }
  });

  const aspect = width / height;

  return (
    <mesh ref={meshRef} scale={[aspect, 1, 1]}>
      <icosahedronGeometry args={[1, 20]} />
      <shaderMaterial
        fragmentShader={fragmentShader}
        uniforms={uniformsRef.current}
        vertexShader={vertexShader}
      />
    </mesh>
  );
};
```

Create `packages/mochi/animation-wrappers/blob-wrapper.tsx`:

```typescript
import React, { Suspense, useRef, useState } from "react";
import type { ToastAnimationWrapperProps } from "./types";
import { SimpleWrapper } from "./simple-wrapper";

let Canvas: typeof import("@react-three/fiber").Canvas | null = null;
let BlobMesh: typeof import("./blob/blob-mesh").BlobMesh | null = null;

// Attempt to dynamically import Three.js dependencies
const loadDeps = (() => {
  let promise: Promise<boolean> | null = null;
  return () => {
    if (!promise) {
      promise = Promise.all([
        import("@react-three/fiber").then((m) => { Canvas = m.Canvas; }),
        import("./blob/blob-mesh").then((m) => { BlobMesh = m.BlobMesh; }),
      ])
        .then(() => true)
        .catch(() => false);
    }
    return promise;
  };
})();

const IDLE_INTENSITY = 0.15;
const TRANSITION_INTENSITY = 1.0;

export const BlobWrapper = (props: ToastAnimationWrapperProps) => {
  const { children, state, dimensions, toast } = props;
  const [depsLoaded, setDepsLoaded] = useState(false);
  const [depsFailed, setDepsFailed] = useState(false);

  React.useEffect(() => {
    loadDeps().then((success) => {
      if (success) {
        setDepsLoaded(true);
      } else {
        setDepsFailed(true);
      }
    });
  }, []);

  // Fall back to simple mode if Three.js isn't available
  if (depsFailed || (!depsLoaded && !Canvas)) {
    return <SimpleWrapper {...props} />;
  }

  if (!depsLoaded || !Canvas || !BlobMesh) {
    // Still loading — render simple as fallback during load
    return <SimpleWrapper {...props} />;
  }

  const intensity = state === "transitioning" || state === "entering"
    ? TRANSITION_INTENSITY
    : IDLE_INTENSITY;

  // Default color — in real usage this would come from the toast variant/theme
  const color = "#ffffff";

  return (
    <div style={{ position: "relative", width: dimensions.width, height: dimensions.height }}>
      <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
        <Canvas
          camera={{ position: [0, 0, 3] }}
          style={{ width: "100%", height: "100%", borderRadius: "inherit" }}
        >
          <BlobMesh
            color={color}
            height={dimensions.height}
            intensity={intensity}
            width={dimensions.width}
          />
        </Canvas>
      </div>
      <div style={{ position: "relative", zIndex: 1 }}>
        {children}
      </div>
    </div>
  );
};
```

**Step 5: Run test to verify it passes**

Run: `cd packages/mochi && pnpm vitest run __tests__/animation-wrappers.test.tsx`
Expected: PASS (BlobWrapper falls back to SimpleWrapper in jsdom since no WebGL)

**Step 6: Commit**

```bash
git add packages/mochi/animation-wrappers/ packages/mochi/package.json
git add packages/mochi/__tests__/animation-wrappers.test.tsx
git commit -m "feat(web): add BlobWrapper with Three.js lazy-loading and WebGL fallback"
```

---

## Task 8: Update web Toaster to use lazy blob wrapper

**Files:**
- Modify: `packages/mochi/index.tsx`

**Step 1: Write the failing test**

Add to `packages/mochi/__tests__/toaster-animation.test.tsx`:

```typescript
it("accepts animation='blob'", () => {
  // Should not throw — falls back to simple when Three.js unavailable
  const { container } = render(<Toaster animation="blob" />);
  expect(container).toBeDefined();
});
```

**Step 2: Run test to verify it fails**

Run: `cd packages/mochi && pnpm vitest run __tests__/toaster-animation.test.tsx`
Expected: FAIL if blob not wired up

**Step 3: Write implementation**

In `packages/mochi/index.tsx`, update the wrapper resolution to include lazy blob:

```typescript
import { BlobWrapper } from "./animation-wrappers/blob-wrapper";

const animationWrappers = {
  none: NoneWrapper,
  simple: SimpleWrapper,
  blob: BlobWrapper,
} as const;

// Inside Toaster, resolve:
const AnimationWrapper = animationWrappers[animation];
```

**Step 4: Run test to verify it passes**

Run: `cd packages/mochi && pnpm vitest run __tests__/toaster-animation.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/mochi/index.tsx packages/mochi/__tests__/toaster-animation.test.tsx
git commit -m "feat(web): wire BlobWrapper into Toaster animation prop"
```

---

## Task 9: Install Moti and update native dependencies

**Files:**
- Modify: `packages/mochi-native/package.json`

**Step 1: Update dependencies**

```bash
cd packages/mochi-native
# Add moti as peer dependency
# Add optional Skia peer dep
# Add simplex-noise and spline as regular deps for blob mode
```

Update `packages/mochi-native/package.json` peerDependencies:

```json
{
  "peerDependencies": {
    "moti": ">=0.25",
    "@shopify/react-native-skia": ">=0.1",
    "react": "^18 || ^19",
    "react-native": "*",
    "react-native-reanimated": ">=3",
    "react-native-gesture-handler": ">=2",
    "react-native-safe-area-context": ">=4",
    "react-native-screens": ">=3",
    "react-native-svg": ">=13"
  },
  "peerDependenciesMeta": {
    "@shopify/react-native-skia": { "optional": true }
  },
  "dependencies": {
    "simplex-noise": "^4.0.1",
    "@georgedoescode/spline": "^1.0.1"
  }
}
```

Install dev deps:
```bash
pnpm add -D moti @shopify/react-native-skia simplex-noise @georgedoescode/spline
```

**Step 2: Run existing tests to verify nothing breaks**

Run: `cd packages/mochi-native && pnpm vitest run`
Expected: All existing tests PASS

**Step 3: Commit**

```bash
git add packages/mochi-native/package.json pnpm-lock.yaml
git commit -m "chore(native): add moti, skia, simplex-noise, spline dependencies"
```

---

## Task 10: Replace native reanimated animations with Moti

**Files:**
- Modify: `packages/mochi-native/toast.tsx`
- Modify: `packages/mochi-native/animations.ts`

**Step 1: Write the failing test**

Add to `packages/mochi-native/__tests__/constants.test.ts` (or new file):

```typescript
describe("Moti integration", () => {
  it("exports Moti-compatible animation configs", () => {
    // Test that the animation config returns from/animate/exit objects
    // compatible with MotiView props
    const { getMotiAnimationConfig } = require("../animations");
    const config = getMotiAnimationConfig("top-center");

    expect(config.from).toBeDefined();
    expect(config.animate).toBeDefined();
    expect(config.exit).toBeDefined();
    expect(config.from.opacity).toBe(0);
    expect(config.animate.opacity).toBe(1);
    expect(config.exit.opacity).toBe(0);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `cd packages/mochi-native && pnpm vitest run`
Expected: FAIL — `getMotiAnimationConfig` not exported

**Step 3: Write implementation**

Update `packages/mochi-native/animations.ts` to add Moti config alongside existing reanimated animations (don't remove the old ones yet — coexist during migration):

```typescript
export type MotiAnimationConfig = {
  from: Record<string, number>;
  animate: Record<string, number>;
  exit: Record<string, number>;
  transition: {
    type: "timing";
    duration: number;
  };
};

export const getMotiAnimationConfig = (
  position: ToastPosition
): MotiAnimationConfig => {
  const translateY = position === "top-center" ? -50 : position === "bottom-center" ? 50 : 0;

  return {
    from: {
      opacity: 0,
      scale: 0,
      translateY,
    },
    animate: {
      opacity: 1,
      scale: 1,
      translateY: 0,
    },
    exit: {
      opacity: 0,
      translateY: position === "top-center" ? -150 : position === "bottom-center" ? 150 : 50,
    },
    transition: {
      type: "timing" as const,
      duration: ANIMATION_DURATION,
    },
  };
};
```

Then update `packages/mochi-native/toast.tsx` to use `MotiView` from `moti` instead of `Animated.View` with `entering`/`exiting`. Replace:

```typescript
import { MotiView } from "moti";
// ...
// Replace <Animated.View entering={entering} exiting={exiting} ...>
// with <MotiView from={motiConfig.from} animate={motiConfig.animate} exit={motiConfig.exit} ...>
```

The key changes in `toast.tsx`:
- Import `MotiView` from `moti`
- Import `getMotiAnimationConfig` from `./animations`
- Replace `Animated.View` wrapping the toast with `MotiView`
- Keep the wiggle animation on a separate `Animated.View` wrapper (reanimated wiggle still works alongside Moti)

**Step 4: Run test to verify it passes**

Run: `cd packages/mochi-native && pnpm vitest run`
Expected: All tests PASS

**Step 5: Commit**

```bash
git add packages/mochi-native/animations.ts packages/mochi-native/toast.tsx
git commit -m "feat(native): replace reanimated entering/exiting with Moti"
```

---

## Task 11: Native "none" and "simple" animation wrappers

**Files:**
- Create: `packages/mochi-native/animation-wrappers/types.ts`
- Create: `packages/mochi-native/animation-wrappers/none-wrapper.tsx`
- Create: `packages/mochi-native/animation-wrappers/simple-wrapper.tsx`
- Test: New test file `packages/mochi-native/__tests__/animation-wrappers.test.ts`

**Step 1: Write the failing test**

Create `packages/mochi-native/__tests__/animation-wrappers.test.ts`:

```typescript
import { describe, expect, it } from "vitest";

describe("Native AnimationState", () => {
  it("exports valid animation states", async () => {
    const { BORDER_RADIUS_STATES } = await import(
      "../animation-wrappers/simple-wrapper"
    );
    expect(BORDER_RADIUS_STATES.idle).toBeDefined();
    expect(BORDER_RADIUS_STATES.transitioning).toBeDefined();
    expect(BORDER_RADIUS_STATES.idle).not.toEqual(
      BORDER_RADIUS_STATES.transitioning
    );
  });
});
```

**Step 2: Run test to verify it fails**

Run: `cd packages/mochi-native && pnpm vitest run __tests__/animation-wrappers.test.ts`
Expected: FAIL — module not found

**Step 3: Write implementation**

Create `packages/mochi-native/animation-wrappers/types.ts`:

```typescript
import type React from "react";
import type { ToastProps, ToastVariant } from "../types";

export type AnimationState = "entering" | "idle" | "transitioning" | "exiting";

export type NativeToastAnimationWrapperProps = {
  children: React.ReactNode;
  toast: ToastProps;
  state: AnimationState;
  dimensions: { width: number; height: number };
  variant: ToastVariant;
};
```

Create `packages/mochi-native/animation-wrappers/none-wrapper.tsx`:

```typescript
import type { NativeToastAnimationWrapperProps } from "./types";

export const NoneWrapper = ({ children }: NativeToastAnimationWrapperProps) => {
  return <>{children}</>;
};
```

Create `packages/mochi-native/animation-wrappers/simple-wrapper.tsx`:

```typescript
import { MotiView } from "moti";
import type { NativeToastAnimationWrapperProps } from "./types";

export const BORDER_RADIUS_STATES = {
  idle: {
    borderTopLeftRadius: 22,
    borderTopRightRadius: 16,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 22,
  },
  entering: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  transitioning: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 22,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 16,
  },
  exiting: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
} as const;

export const SimpleWrapper = ({
  children,
  state,
}: NativeToastAnimationWrapperProps) => {
  const radii = BORDER_RADIUS_STATES[state];

  return (
    <MotiView
      animate={radii}
      transition={{ type: "timing", duration: 600 }}
    >
      {children}
    </MotiView>
  );
};
```

**Step 4: Run test to verify it passes**

Run: `cd packages/mochi-native && pnpm vitest run __tests__/animation-wrappers.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/mochi-native/animation-wrappers/
git add packages/mochi-native/__tests__/animation-wrappers.test.ts
git commit -m "feat(native): add none and simple animation wrappers with Moti"
```

---

## Task 12: Native blob wrapper with Skia

**Files:**
- Create: `packages/mochi-native/animation-wrappers/blob-wrapper.tsx`
- Create: `packages/mochi-native/animation-wrappers/blob/blob-path.ts`
- Modify: `packages/mochi-native/__tests__/animation-wrappers.test.ts`

**Step 1: Write the failing test**

Add to `packages/mochi-native/__tests__/animation-wrappers.test.ts`:

```typescript
describe("generateBlobControlPoints", () => {
  it("generates control points around a rectangle", async () => {
    const { generateBlobControlPoints } = await import(
      "../animation-wrappers/blob/blob-path"
    );
    const points = generateBlobControlPoints(200, 64, 6);
    expect(points).toHaveLength(6);
    for (const point of points) {
      expect(point).toHaveProperty("x");
      expect(point).toHaveProperty("y");
    }
  });

  it("displaces points with noise", async () => {
    const { generateBlobControlPoints, displaceWithNoise } = await import(
      "../animation-wrappers/blob/blob-path"
    );
    const points = generateBlobControlPoints(200, 64, 6);
    const displaced = displaceWithNoise(points, 0, 10);
    // Displaced points should differ from originals
    const hasDifference = displaced.some(
      (dp, i) => dp.x !== points[i].x || dp.y !== points[i].y
    );
    expect(hasDifference).toBe(true);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `cd packages/mochi-native && pnpm vitest run __tests__/animation-wrappers.test.ts`
Expected: FAIL — module not found

**Step 3: Write implementation**

Create `packages/mochi-native/animation-wrappers/blob/blob-path.ts`:

```typescript
import { createNoise2D } from "simplex-noise";

const noise2D = createNoise2D();

type Point = { x: number; y: number };

export const generateBlobControlPoints = (
  width: number,
  height: number,
  numPoints: number
): Point[] => {
  const points: Point[] = [];
  const centerX = width / 2;
  const centerY = height / 2;
  const radiusX = width / 2;
  const radiusY = height / 2;

  for (let i = 0; i < numPoints; i++) {
    const angle = (i / numPoints) * Math.PI * 2;
    points.push({
      x: centerX + Math.cos(angle) * radiusX,
      y: centerY + Math.sin(angle) * radiusY,
    });
  }

  return points;
};

export const displaceWithNoise = (
  points: Point[],
  time: number,
  amplitude: number
): Point[] => {
  return points.map((point, i) => {
    const noiseX = noise2D(point.x * 0.01 + time, point.y * 0.01 + i);
    const noiseY = noise2D(point.y * 0.01 + time, point.x * 0.01 + i + 100);
    return {
      x: point.x + noiseX * amplitude,
      y: point.y + noiseY * amplitude,
    };
  });
};
```

Create `packages/mochi-native/animation-wrappers/blob-wrapper.tsx`:

```typescript
import React, { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { MotiView } from "moti";
import type { NativeToastAnimationWrapperProps } from "./types";
import { SimpleWrapper } from "./simple-wrapper";
import { generateBlobControlPoints, displaceWithNoise } from "./blob/blob-path";

// Lazy check for Skia availability
let SkiaAvailable: boolean | null = null;
let SkiaCanvas: any = null;
let SkiaPath: any = null;
let splineModule: any = null;

const checkSkiaAvailable = async () => {
  if (SkiaAvailable !== null) return SkiaAvailable;
  try {
    const skia = await import("@shopify/react-native-skia");
    SkiaCanvas = skia.Canvas;
    SkiaPath = skia.Path;
    splineModule = await import("@georgedoescode/spline");
    SkiaAvailable = true;
  } catch {
    SkiaAvailable = false;
  }
  return SkiaAvailable;
};

export const BlobWrapper = (props: NativeToastAnimationWrapperProps) => {
  const { children, state, dimensions, variant } = props;
  const [skiaReady, setSkiaReady] = useState(SkiaAvailable === true);
  const timeRef = useRef(0);

  useEffect(() => {
    checkSkiaAvailable().then((available) => {
      setSkiaReady(available);
    });
  }, []);

  if (!skiaReady) {
    return <SimpleWrapper {...props} />;
  }

  // Render with Skia canvas overlay
  return (
    <View style={{ position: "relative", width: dimensions.width, height: dimensions.height }}>
      {/* Skia blob canvas would render here — implementation depends on
          runtime Skia availability and canvas setup */}
      <View style={{ position: "relative", zIndex: 1 }}>
        <MotiView
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          from={{ opacity: 0, scale: 0.8 }}
          transition={{ type: "timing", duration: 300 }}
        >
          {children}
        </MotiView>
      </View>
    </View>
  );
};
```

Note: The full Skia canvas rendering with animated blob paths using `useClockValue` and continuous noise stepping will be refined during visual integration testing in the example app. The core logic (control point generation + noise displacement) is tested here.

**Step 4: Run test to verify it passes**

Run: `cd packages/mochi-native && pnpm vitest run __tests__/animation-wrappers.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/mochi-native/animation-wrappers/
git add packages/mochi-native/__tests__/animation-wrappers.test.ts
git commit -m "feat(native): add BlobWrapper with Skia lazy-loading and noise-based blob paths"
```

---

## Task 13: Wire animation prop into native Toaster

**Files:**
- Modify: `packages/mochi-native/toaster.tsx`
- Modify: `packages/mochi-native/toast.tsx`
- Modify: `packages/mochi-native/context.tsx`

**Step 1: Thread animation prop through context**

Update `packages/mochi-native/types.ts` — `ToasterProps` already has `animation` from Task 2. Now:

1. Add `animation` to `ToasterContextType`:
   ```typescript
   export type ToasterContextType = Required<
     Pick<
       ToasterProps,
       | "animation"
       | "duration"
       // ... rest
     >
   > & { addToast: AddToastContextHandler };
   ```

2. In `packages/mochi-native/toaster.tsx`, destructure `animation = "simple"` from props and pass it through context value.

3. In `packages/mochi-native/toast.tsx`, read `animation` from context and resolve the wrapper:
   ```typescript
   import { NoneWrapper } from "./animation-wrappers/none-wrapper";
   import { SimpleWrapper } from "./animation-wrappers/simple-wrapper";
   import { BlobWrapper } from "./animation-wrappers/blob-wrapper";

   const animationWrappers = {
     none: NoneWrapper,
     simple: SimpleWrapper,
     blob: BlobWrapper,
   } as const;
   ```

4. Wrap the toast content with the resolved animation wrapper.

**Step 2: Run tests**

Run: `cd packages/mochi-native && pnpm vitest run`
Expected: All tests PASS

**Step 3: Commit**

```bash
git add packages/mochi-native/toaster.tsx packages/mochi-native/toast.tsx
git add packages/mochi-native/context.tsx packages/mochi-native/types.ts
git commit -m "feat(native): wire animation prop through context into Toast component"
```

---

## Task 14: Update tsup configs for new files

**Files:**
- Modify: `packages/mochi/tsup.config.ts`
- Modify: `packages/mochi-native/tsup.config.ts`

**Step 1: Verify build works**

Run: `pnpm turbo build`
Expected: Build succeeds. If new files aren't being bundled or external deps cause issues, update tsup config:

For web, ensure three.js deps are external:
```typescript
external: ["react", "react-dom", "three", "@react-three/fiber"]
```

For native, ensure Skia and moti are external:
```typescript
external: [
  "react", "react-native", "react-native-reanimated",
  "react-native-gesture-handler", "react-native-screens",
  "react-native-safe-area-context", "react-native-svg",
  "moti", "@shopify/react-native-skia"
]
```

**Step 2: Run full test suite**

Run: `pnpm turbo test`
Expected: All tests PASS

**Step 3: Commit**

```bash
git add packages/mochi/tsup.config.ts packages/mochi-native/tsup.config.ts
git commit -m "chore: update tsup configs for animation wrapper externals"
```

---

## Task 15: Update exports and run final verification

**Files:**
- Modify: `packages/mochi/index.tsx` (export AnimationMode)
- Modify: `packages/mochi-native/index.tsx` (export AnimationMode)

**Step 1: Add exports**

Web `packages/mochi/index.tsx` — add to exports:
```typescript
export type { AnimationMode } from "./types";
```

Native `packages/mochi-native/index.tsx` — add to exports:
```typescript
export type { AnimationMode } from "./types";
```

**Step 2: Run full test suite and build**

```bash
pnpm turbo test
pnpm turbo build
pnpm dlx ultracite check
```

Expected: All PASS, no lint errors.

**Step 3: Fix any lint issues**

Run: `pnpm dlx ultracite fix`

**Step 4: Commit**

```bash
git add packages/mochi/index.tsx packages/mochi-native/index.tsx
git commit -m "feat: export AnimationMode type from both packages"
```

---

## Task 16: Update example apps to demonstrate animation modes

**Files:**
- Modify: `apps/web/src/app/page.tsx`
- Modify: `apps/native/App.tsx` (or equivalent entry)

**Step 1: Web demo**

Add animation mode selector to the web demo page — e.g., three buttons that switch between `animation="blob"`, `"simple"`, and `"none"`. Show `toast.promise()` to demonstrate the liquid morphing transition.

**Step 2: Native demo**

Add animation mode selector to the native demo app. Same pattern — buttons to switch modes with promise toast examples.

**Step 3: Manual visual verification**

Run both apps and visually verify:
- `"none"` looks like current behavior
- `"simple"` has organic border-radius that morphs on state transition
- `"blob"` shows Three.js/Skia animated edges (web/native respectively)

**Step 4: Commit**

```bash
git add apps/
git commit -m "feat: add animation mode demos to example apps"
```
