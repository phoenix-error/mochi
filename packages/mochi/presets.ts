export interface PresetConfig {
  bounce: number;
  spring: boolean;
}

export const animationPresets = {
  smooth: { bounce: 0.1, spring: true },
  bouncy: { bounce: 0.6, spring: true },
  subtle: { bounce: 0.05, spring: true },
  snappy: { bounce: 0.4, spring: true },
} as const satisfies Record<string, PresetConfig>;

export type AnimationPresetName = keyof typeof animationPresets;

export function resolvePreset(
  preset: AnimationPresetName | PresetConfig | undefined
): PresetConfig {
  if (!preset) {
    return animationPresets.snappy;
  }
  if (typeof preset === "string") {
    return animationPresets[preset];
  }
  return preset;
}

/**
 * Derives a spring config from bounce value for squish animations.
 * bounce 0-0.8 maps to: stiffness 200-550, damping 24-8
 */
export function squishSpring(
  durationSec: number,
  defaultDur: number,
  bounce = 0.4
) {
  const scale = durationSec / defaultDur;
  const stiffness = 200 + bounce * 437.5;
  const damping = 24 - bounce * 20;
  const mass = 0.7 * scale;
  return { type: "spring" as const, stiffness, damping, mass };
}

/** Convert preset config to a framer-motion spring transition. */
export function presetToSpring(config: PresetConfig, durationSec = 0.6) {
  if (!config.spring) {
    return {
      duration: durationSec,
      ease: [0.4, 0, 0.2, 1] as const,
    };
  }
  return {
    type: "spring" as const,
    bounce: config.bounce,
    duration: durationSec,
  };
}
