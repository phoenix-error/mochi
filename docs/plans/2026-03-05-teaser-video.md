# Mochi Teaser Video Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a 10-second teaser video for Mochi using Remotion, featuring organic blob animations, the logo, and tagline — no toast UI revealed.

**Architecture:** Standalone Remotion project in `promotion/` at repo root. Single composition (1080x1080, 30fps, 300 frames). SVG blobs driven by simplex noise with gooey filter, spring-based text animations. Mochi's mocha color palette throughout.

**Tech Stack:** Remotion 4, React, simplex-noise, @remotion/google-fonts (Inter)

---

### Task 1: Scaffold Remotion project

**Files:**
- Create: `promotion/package.json`
- Create: `promotion/tsconfig.json`
- Create: `promotion/src/index.ts`
- Create: `promotion/src/Root.tsx`

**Step 1: Create the promotion directory and initialize Remotion**

```bash
cd /Users/lucabecker/Documents/Programming/mochi
mkdir -p promotion/src promotion/public
```

**Step 2: Create package.json**

Create `promotion/package.json`:
```json
{
  "name": "mochi-promotion",
  "private": true,
  "scripts": {
    "studio": "remotion studio",
    "render": "remotion render MochiTeaser --output=out/teaser.mp4",
    "render:gif": "remotion render MochiTeaser --output=out/teaser.gif --image-format=png"
  },
  "dependencies": {
    "@remotion/cli": "4.0.291",
    "@remotion/google-fonts": "4.0.291",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "remotion": "4.0.291",
    "simplex-noise": "^4.0.3"
  },
  "devDependencies": {
    "@types/react": "^19.0.0",
    "typescript": "^5.7.0"
  }
}
```

**Step 3: Create tsconfig.json**

Create `promotion/tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "outDir": "dist"
  },
  "include": ["src"]
}
```

**Step 4: Create entry file**

Create `promotion/src/index.ts`:
```ts
import { registerRoot } from "remotion";
import { RemotionRoot } from "./Root";

registerRoot(RemotionRoot);
```

**Step 5: Create Root with empty composition**

Create `promotion/src/Root.tsx`:
```tsx
import { Composition } from "remotion";
import { MochiTeaser } from "./MochiTeaser";

export const RemotionRoot = () => {
  return (
    <Composition
      id="MochiTeaser"
      component={MochiTeaser}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1080}
    />
  );
};
```

**Step 6: Create placeholder composition component**

Create `promotion/src/MochiTeaser.tsx`:
```tsx
import { AbsoluteFill } from "remotion";

export const MochiTeaser = () => {
  return (
    <AbsoluteFill
      style={{ backgroundColor: "#2c1a0e", justifyContent: "center", alignItems: "center" }}
    >
      <div style={{ color: "#ece0d1", fontSize: 40 }}>Placeholder</div>
    </AbsoluteFill>
  );
};
```

**Step 7: Install dependencies and verify studio launches**

```bash
cd /Users/lucabecker/Documents/Programming/mochi/promotion && pnpm install
pnpm studio
```

Verify the Remotion Studio opens and shows "MochiTeaser" composition with a dark brown background.

**Step 8: Commit**

```bash
git add promotion/
git commit -m "feat(promotion): scaffold Remotion project for teaser video"
```

---

### Task 2: Blob SVG component with simplex noise

**Files:**
- Create: `promotion/src/Blob.tsx`
- Create: `promotion/src/colors.ts`

**Step 1: Create the color constants file**

Create `promotion/src/colors.ts` — Mochi's mocha palette + toast state colors:
```ts
export const COLORS = {
  bg: "#2c1a0e",
  cream: "#ece0d1",
  muted: "#7a5f48",
  accent: "#dfd0be",
  // Toast state colors (oklch converted to hex approximations)
  success: "#4ade80",
  info: "#60a5fa",
  warning: "#facc15",
  error: "#f87171",
} as const;
```

**Step 2: Create the Blob component**

Create `promotion/src/Blob.tsx` — an animated SVG blob using simplex noise:

```tsx
import { createNoise2D } from "simplex-noise";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

const noise2D = createNoise2D(() => 0.42);

type BlobProps = {
  size: number;
  color: string;
  complexity?: number;
  wobbleSpeed?: number;
  wobbleAmount?: number;
  cx?: number;
  cy?: number;
  opacity?: number;
};

const generateBlobPath = (
  cx: number,
  cy: number,
  radius: number,
  points: number,
  noiseOffset: number,
  noiseAmount: number,
): string => {
  const angleStep = (Math.PI * 2) / points;
  const coords: [number, number][] = [];

  for (let i = 0; i < points; i++) {
    const angle = i * angleStep;
    const noiseVal = noise2D(
      Math.cos(angle) * 1.5 + noiseOffset,
      Math.sin(angle) * 1.5 + noiseOffset,
    );
    const r = radius + noiseVal * noiseAmount;
    coords.push([cx + Math.cos(angle) * r, cy + Math.sin(angle) * r]);
  }

  // Catmull-Rom to cubic bezier conversion for smooth closed path
  const n = coords.length;
  let d = `M ${coords[0][0]},${coords[0][1]} `;

  for (let i = 0; i < n; i++) {
    const p0 = coords[(i - 1 + n) % n];
    const p1 = coords[i];
    const p2 = coords[(i + 1) % n];
    const p3 = coords[(i + 2) % n];

    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;

    d += `C ${cp1x},${cp1y} ${cp2x},${cp2y} ${p2[0]},${p2[1]} `;
  }

  return d + "Z";
};

export const Blob = ({
  size,
  color,
  complexity = 8,
  wobbleSpeed = 0.02,
  wobbleAmount = 0.3,
  cx = 0,
  cy = 0,
  opacity = 1,
}: BlobProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const time = frame / fps;
  const noiseOffset = time * wobbleSpeed * 60;
  const radius = size / 2;
  const noiseAmt = radius * wobbleAmount;

  const path = generateBlobPath(
    radius + 50,
    radius + 50,
    radius,
    complexity,
    noiseOffset,
    noiseAmt,
  );

  const viewSize = size + 100;

  return (
    <svg
      height={viewSize}
      style={{
        position: "absolute",
        left: cx - viewSize / 2,
        top: cy - viewSize / 2,
        opacity,
      }}
      viewBox={`0 0 ${viewSize} ${viewSize}`}
      width={viewSize}
    >
      <defs>
        <filter id="gooey">
          <feGaussianBlur in="SourceGraphic" result="blur" stdDeviation="12" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            result="goo"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
      </defs>
      <path d={path} fill={color} style={{ filter: "url(#gooey)" }} />
    </svg>
  );
};
```

**Step 3: Verify blob renders in the placeholder**

Temporarily import `Blob` into `MochiTeaser.tsx` and render it to confirm animation works.

**Step 4: Commit**

```bash
git add promotion/src/Blob.tsx promotion/src/colors.ts
git commit -m "feat(promotion): add simplex noise blob SVG component"
```

---

### Task 3: Gooey blob scene with multi-blob merging

**Files:**
- Create: `promotion/src/BlobScene.tsx`

**Step 1: Create BlobScene component**

Create `promotion/src/BlobScene.tsx` — manages multiple blobs that split, orbit, and merge:

```tsx
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "./colors";
import { Blob } from "./Blob";

export const BlobScene = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Beat 1 (0-2s): Single blob fades in
  const enterOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const enterScale = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 80 },
  });

  // Beat 2 (2-4s): Split into 3 blobs that orbit
  const splitProgress = interpolate(frame, [60, 90], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Beat 3 (4-6s): Merge back + morph to pill silhouette
  const mergeProgress = interpolate(frame, [120, 160], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Beat 4-5 (6-10s): Blur out for text
  const blurOut = interpolate(frame, [180, 220], [0, 30], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const sceneOpacity = interpolate(frame, [200, 240], [1, 0.15], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Orbit positions for split blobs
  const time = frame / fps;
  const orbitRadius = 160 * splitProgress * (1 - mergeProgress);
  const blobColors = [COLORS.success, COLORS.info, COLORS.warning];

  // Main blob size shrinks during split, grows during merge
  const mainSize = interpolate(
    splitProgress - mergeProgress,
    [-1, 0, 1],
    [280, 280, 120],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Pill morph: stretch horizontally during merge
  const pillStretch = interpolate(mergeProgress, [0.5, 1], [1, 2.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pillSquash = interpolate(mergeProgress, [0.5, 1], [1, 0.45], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cx = 540;
  const cy = 540;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: enterOpacity * sceneOpacity,
        filter: `blur(${blurOut}px)`,
        transform: `scale(${enterScale})`,
        transformOrigin: "center",
      }}
    >
      {/* Main blob */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scaleX(${pillStretch}) scaleY(${pillSquash})`,
          transformOrigin: "center",
        }}
      >
        <Blob
          color={COLORS.cream}
          complexity={10}
          cx={cx}
          cy={cy}
          size={mainSize}
          wobbleAmount={0.25}
          wobbleSpeed={0.015}
        />
      </div>

      {/* Orbiting split blobs */}
      {splitProgress > 0 &&
        mergeProgress < 1 &&
        blobColors.map((color, i) => {
          const angle = (Math.PI * 2 * i) / 3 + time * 1.5;
          const blobX = cx + Math.cos(angle) * orbitRadius;
          const blobY = cy + Math.sin(angle) * orbitRadius;
          const splitSize = 80 * splitProgress * (1 - mergeProgress);
          const splitOpacity = splitProgress * (1 - mergeProgress);

          return (
            <Blob
              color={color}
              complexity={6}
              cx={blobX}
              cy={blobY}
              key={color}
              opacity={splitOpacity}
              size={splitSize}
              wobbleAmount={0.4}
              wobbleSpeed={0.03}
            />
          );
        })}
    </div>
  );
};
```

**Step 2: Verify in studio**

Import `BlobScene` into `MochiTeaser.tsx`, render it, and scrub through timeline to verify:
- 0-2s: blob fades in with spring
- 2-4s: 3 colored blobs split off and orbit
- 4-6s: blobs merge, shape stretches to pill
- 6-8s: blur increases, opacity decreases

**Step 3: Commit**

```bash
git add promotion/src/BlobScene.tsx
git commit -m "feat(promotion): add multi-blob scene with split/merge animation"
```

---

### Task 4: Text animations (logo + tagline)

**Files:**
- Create: `promotion/src/TextReveal.tsx`

**Step 1: Create TextReveal component**

Create `promotion/src/TextReveal.tsx`:

```tsx
import { loadFont } from "@remotion/google-fonts/Inter";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS } from "./colors";

const { fontFamily } = loadFont("normal", {
  weights: ["600", "400"],
  subsets: ["latin"],
});

export const TextReveal = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // "Mochi." appears at frame 180 (6s)
  const titleFrame = frame - 180;
  const titleSpring = spring({
    frame: Math.max(0, titleFrame),
    fps,
    config: { damping: 12, stiffness: 100 },
  });
  const titleOpacity = interpolate(titleFrame, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleY = interpolate(titleSpring, [0, 1], [40, 0]);
  const titleScale = interpolate(titleSpring, [0, 1], [0.9, 1]);

  // Tagline appears at frame 220 (7.3s)
  const taglineFrame = frame - 220;
  const taglineOpacity = interpolate(taglineFrame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const taglineY = interpolate(taglineFrame, [0, 20], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Exit: everything scales down at the end
  const exitFrame = frame - (durationInFrames - 20);
  const exitScale = interpolate(exitFrame, [0, 20], [1, 0.95], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitOpacity = interpolate(exitFrame, [0, 20], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        fontFamily,
        transform: `scale(${exitScale})`,
        opacity: exitOpacity,
      }}
    >
      {/* Mochi. */}
      <div
        style={{
          fontSize: 120,
          fontWeight: 600,
          color: COLORS.cream,
          letterSpacing: "-0.04em",
          opacity: titleOpacity,
          transform: `translateY(${titleY}px) scale(${titleScale})`,
        }}
      >
        Mochi<span style={{ color: COLORS.muted }}>.</span>
      </div>

      {/* Tagline */}
      <div
        style={{
          fontSize: 28,
          fontWeight: 400,
          color: COLORS.muted,
          marginTop: 16,
          opacity: taglineOpacity,
          transform: `translateY(${taglineY}px)`,
          letterSpacing: "-0.01em",
        }}
      >
        Toasts that feel alive.
      </div>
    </div>
  );
};
```

**Step 2: Verify in studio**

Scrub to frame 180+ and confirm "Mochi." springs in, followed by tagline fade.

**Step 3: Commit**

```bash
git add promotion/src/TextReveal.tsx
git commit -m "feat(promotion): add text reveal with spring animations"
```

---

### Task 5: Assemble final composition

**Files:**
- Modify: `promotion/src/MochiTeaser.tsx`

**Step 1: Wire everything together**

Update `promotion/src/MochiTeaser.tsx`:

```tsx
import { AbsoluteFill, Sequence } from "remotion";
import { BlobScene } from "./BlobScene";
import { COLORS } from "./colors";
import { TextReveal } from "./TextReveal";

export const MochiTeaser = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg }}>
      {/* Blob animation runs full duration */}
      <Sequence durationInFrames={300} premountFor={30}>
        <BlobScene />
      </Sequence>

      {/* Text appears from frame 180 onwards */}
      <Sequence durationInFrames={300} premountFor={30}>
        <TextReveal />
      </Sequence>
    </AbsoluteFill>
  );
};
```

**Step 2: Preview full 10s in studio**

Run through the full timeline and verify all 5 beats flow smoothly:
1. (0-2s) Blob fade in
2. (2-4s) Split + orbit with colors
3. (4-6s) Merge to pill shape
4. (6-8s) Blur backdrop, "Mochi." springs in
5. (8-10s) Tagline fades in, subtle exit

**Step 3: Render the video**

```bash
cd /Users/lucabecker/Documents/Programming/mochi/promotion
pnpm render
```

Output: `promotion/out/teaser.mp4`

**Step 4: Commit**

```bash
git add promotion/src/MochiTeaser.tsx promotion/out/
git commit -m "feat(promotion): assemble final teaser composition and render"
```

---

### Task 6: Polish and tuning

**Files:**
- Modify: `promotion/src/BlobScene.tsx` (if timing adjustments needed)
- Modify: `promotion/src/TextReveal.tsx` (if timing adjustments needed)
- Create: `promotion/.gitignore`

**Step 1: Add .gitignore**

Create `promotion/.gitignore`:
```
node_modules/
dist/
.remotion/
```

**Step 2: Fine-tune timing in studio**

Open studio and adjust:
- Blob wobble speed/amount for the right organic feel
- Split/merge timing for smooth flow
- Text entrance timing relative to blob blur
- Spring configs (damping, stiffness) for the right weight

**Step 3: Final render and commit**

```bash
pnpm render
git add -A promotion/
git commit -m "feat(promotion): polish teaser video timing and add gitignore"
```
