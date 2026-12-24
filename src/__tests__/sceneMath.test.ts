import { describe, expect, it } from "vitest";
import {
  computeCameraPose,
  computeCardPose,
  computeScrollTarget,
  PRINT_SPECS,
  stepDampedValue,
} from "../components/three/sceneMath";

describe("sceneMath", () => {
  it("clamps scroll target between 0 and 1", () => {
    expect(computeScrollTarget(-100, 1000)).toBe(0);
    expect(computeScrollTarget(0, 1000)).toBe(0);
    expect(computeScrollTarget(500, 1000)).toBe(0.5);
    expect(computeScrollTarget(2000, 1000)).toBe(1);
    expect(computeScrollTarget(200, 0)).toBe(0);
  });

  it("converges smoothly with exponential damping", () => {
    let val = 0;
    for (let i = 0; i < 40; i++) {
      val = stepDampedValue(val, 1, 0.15);
    }
    expect(val).toBeGreaterThan(0.99);
    expect(val).toBeLessThanOrEqual(1);
  });

  it("keeps foreground prints in outer margins away from central text", () => {
    const foreground = PRINT_SPECS.filter((s) => s.baseZ > -9);
    expect(foreground.length).toBeGreaterThanOrEqual(8);
    foreground.forEach((spec) => {
      expect(Math.abs(spec.baseX)).toBeGreaterThan(4.5);
    });
  });

  it("moves prints upward with scroll and tilts proportionally to velocity", () => {
    const spec = PRINT_SPECS[0];
    const start = computeCardPose(spec, 0, 0, { x: 0, y: 0 }, false);
    const mid = computeCardPose(spec, 0.5, 0.04, { x: 0.2, y: -0.1 }, false);

    expect(mid.y).toBeGreaterThan(start.y);
    expect(mid.rotX).toBeGreaterThan(start.rotX);
    expect(start.opacity).toBeGreaterThanOrEqual(0);
    expect(start.opacity).toBeLessThanOrEqual(1);
    expect(mid.opacity).toBeGreaterThanOrEqual(0);
    expect(mid.opacity).toBeLessThanOrEqual(1);
  });

  it("computes compact tier with lower opacity and wider outer X margin", () => {
    const spec = PRINT_SPECS.find((s) => s.compact)!;
    const desktop = computeCardPose(spec, 0.05, 0, { x: 0, y: 0 }, false);
    const tablet = computeCardPose(spec, 0.05, 0, { x: 0, y: 0 }, true);

    expect(Math.abs(tablet.x)).toBeGreaterThan(Math.abs(desktop.x));
    expect(tablet.opacity).toBeLessThanOrEqual(desktop.opacity);
  });

  it("returns gentle camera pose shifts on scroll and pointer movement", () => {
    const neutral = computeCameraPose(0, { x: 0, y: 0 });
    const shifted = computeCameraPose(0.5, { x: 1, y: -1 });
    expect(shifted.z).toBeLessThan(neutral.z);
    expect(shifted.x).toBeGreaterThan(0);
    expect(shifted.y).toBeGreaterThan(0);
  });
});
