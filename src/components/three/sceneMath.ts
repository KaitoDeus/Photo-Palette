export interface PrintSpec {
  id: number;
  assetIndex: number;
  /** World X position (outer gallery margins keep center text clear). */
  baseX: number;
  /** World Y position at scrollProgress = 0. */
  baseY: number;
  /** World Z depth (negative = further behind camera). */
  baseZ: number;
  /** Photo width in world units (excluding matte border). */
  width: number;
  /** Photo height in world units (excluding matte border). */
  height: number;
  /** Resting rotation in radians. */
  baseRotX: number;
  baseRotY: number;
  baseRotZ: number;
  /** Individual scroll parallax multiplier. */
  speed: number;
  /** Subtle horizontal sway amplitude during scroll. */
  swayAmp: number;
  /** Phase offset for sway & tilt variance. */
  phase: number;
  /** Peak opacity when in view. */
  baseOpacity: number;
  /** Included in compact tablet tier (<= 1023px). */
  compact?: boolean;
}

export interface PointerOffset {
  x: number;
  y: number;
}

export interface CardPose {
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  opacity: number;
}

export interface CameraPose {
  x: number;
  y: number;
  z: number;
  lookY: number;
}

export const CAMERA_FOV = 42;
export const CAMERA_BASE_Z = 7.6;
export const SCROLL_TRAVEL_Y = 14.5;

/**
 * 12 curated studio sample prints arranged along calm left/right corridors
 * so central typography on Hero, Pricing, and Spotlight remains legible.
 */
export const PRINT_SPECS: PrintSpec[] = [
  // Hero band (pushed cleanly into outer margins)
  { id: 0, assetIndex: 0, baseX: -6.15, baseY: 1.9, baseZ: -2.6, width: 1.35, height: 1.8, baseRotX: 0.06, baseRotY: 0.24, baseRotZ: -0.09, speed: 1.05, swayAmp: 0.14, phase: 0.2, baseOpacity: 0.56, compact: true },
  { id: 1, assetIndex: 1, baseX: 6.45, baseY: -1.1, baseZ: -3.2, width: 1.45, height: 1.92, baseRotX: -0.04, baseRotY: -0.22, baseRotZ: 0.07, speed: 0.92, swayAmp: 0.12, phase: 1.1, baseOpacity: 0.54, compact: true },
  { id: 2, assetIndex: 2, baseX: -6.85, baseY: -1.85, baseZ: -4.4, width: 1.6, height: 1.6, baseRotX: 0.03, baseRotY: 0.18, baseRotZ: 0.05, speed: 0.85, swayAmp: 0.15, phase: 2.0, baseOpacity: 0.44 },
  { id: 3, assetIndex: 3, baseX: 6.05, baseY: 2.35, baseZ: -5.2, width: 1.4, height: 1.85, baseRotX: -0.05, baseRotY: -0.15, baseRotZ: -0.08, speed: 0.76, swayAmp: 0.1, phase: 3.1, baseOpacity: 0.38, compact: true },

  // Mid scroll bands (Campaigns, Concepts, Gallery)
  { id: 4, assetIndex: 4, baseX: -6.55, baseY: -5.1, baseZ: -2.9, width: 1.5, height: 2.0, baseRotX: 0.05, baseRotY: 0.2, baseRotZ: -0.06, speed: 1.12, swayAmp: 0.12, phase: 0.9, baseOpacity: 0.52, compact: true },
  { id: 5, assetIndex: 5, baseX: 6.6, baseY: -6.4, baseZ: -3.8, width: 1.55, height: 1.55, baseRotX: -0.03, baseRotY: -0.18, baseRotZ: 0.08, speed: 0.96, swayAmp: 0.12, phase: 2.4, baseOpacity: 0.48, compact: true },
  { id: 6, assetIndex: 6, baseX: -6.15, baseY: -9.2, baseZ: -4.6, width: 1.4, height: 1.88, baseRotX: 0.04, baseRotY: 0.22, baseRotZ: 0.06, speed: 0.9, swayAmp: 0.14, phase: 3.9, baseOpacity: 0.46 },
  { id: 7, assetIndex: 7, baseX: 6.95, baseY: -10.5, baseZ: -3.1, width: 1.45, height: 1.9, baseRotX: -0.05, baseRotY: -0.24, baseRotZ: -0.05, speed: 1.08, swayAmp: 0.12, phase: 4.5, baseOpacity: 0.5, compact: true },

  // Lower scroll bands (HowItWorks, Pricing, Testimonials)
  { id: 8, assetIndex: 8, baseX: -6.75, baseY: -12.8, baseZ: -3.6, width: 1.52, height: 1.52, baseRotX: 0.04, baseRotY: 0.16, baseRotZ: -0.08, speed: 1.02, swayAmp: 0.12, phase: 5.1, baseOpacity: 0.5 },
  { id: 9, assetIndex: 9, baseX: 6.35, baseY: -14.2, baseZ: -4.9, width: 1.45, height: 1.92, baseRotX: -0.04, baseRotY: -0.18, baseRotZ: 0.07, speed: 0.88, swayAmp: 0.12, phase: 1.7, baseOpacity: 0.42 },

  // Deep atmospheric background prints (very soft opacity behind open bands)
  { id: 10, assetIndex: 10, baseX: -2.1, baseY: -3.6, baseZ: -10.2, width: 1.85, height: 2.4, baseRotX: 0.02, baseRotY: 0.08, baseRotZ: -0.05, speed: 0.55, swayAmp: 0.08, phase: 2.8, baseOpacity: 0.14 },
  { id: 11, assetIndex: 11, baseX: 2.3, baseY: -9.8, baseZ: -10.8, width: 1.95, height: 1.95, baseRotX: -0.02, baseRotY: -0.08, baseRotZ: 0.04, speed: 0.5, swayAmp: 0.08, phase: 4.2, baseOpacity: 0.14 },
];

export function computeScrollTarget(scrollY: number, maxScroll: number): number {
  if (!Number.isFinite(maxScroll) || maxScroll <= 0) return 0;
  return Math.max(0, Math.min(1, scrollY / maxScroll));
}

export function stepDampedValue(
  current: number,
  target: number,
  factor: number,
): number {
  return current + (target - current) * factor;
}

export function computeCardPose(
  spec: PrintSpec,
  progress: number,
  velocity: number,
  pointer: PointerOffset,
  compact: boolean,
): CardPose {
  const clampedProgress = Math.max(0, Math.min(1, progress));
  const clampedVelocity = Math.max(-0.08, Math.min(0.08, velocity));
  const depthFactor = Math.max(0.35, Math.min(1, (14 + spec.baseZ) / 11.5));
  const xScale = compact ? 1.08 : 1;

  const y = spec.baseY + clampedProgress * SCROLL_TRAVEL_Y * spec.speed;
  const x =
    spec.baseX * xScale +
    Math.sin(clampedProgress * Math.PI * 2 + spec.phase) * spec.swayAmp +
    pointer.x * 0.22 * depthFactor;
  const z = spec.baseZ + Math.sin(clampedProgress * Math.PI + spec.phase) * 0.35;

  const rotX = spec.baseRotX + clampedVelocity * 2.8 + pointer.y * 0.06;
  const rotY =
    spec.baseRotY +
    Math.sin(clampedProgress * Math.PI * 1.5 + spec.phase) * 0.12 -
    pointer.x * 0.1;
  const rotZ =
    spec.baseRotZ +
    Math.cos(clampedProgress * Math.PI + spec.phase) * 0.05 +
    clampedVelocity * 1.1;

  // Fade softly when drifting far from the camera's active vertical band
  const distFromCenterY = Math.abs(y);
  const edgeFade = Math.max(0, Math.min(1, 1 - (distFromCenterY - 4.2) / 3.8));
  const compactFade = compact ? 0.48 : 1;

  return {
    x,
    y,
    z,
    rotX,
    rotY,
    rotZ,
    opacity: Number((spec.baseOpacity * edgeFade * compactFade).toFixed(4)),
  };
}

export function computeCameraPose(
  progress: number,
  pointer: PointerOffset,
): CameraPose {
  const clampedProgress = Math.max(0, Math.min(1, progress));
  return {
    x: pointer.x * 0.24,
    y: -pointer.y * 0.16,
    z: CAMERA_BASE_Z - Math.sin(clampedProgress * Math.PI) * 0.45,
    lookY: 0,
  };
}
