import { describe, expect, it } from "vitest";
import { computeFrameSlots } from "../features/photobooth/utils/imageExport";
import { Frame } from "../features/photobooth/types";

function makeFrame(layout: Frame["layout"], overrides: Partial<Frame> = {}): Frame {
  return {
    id: `test-${layout}`,
    name: `Test ${layout}`,
    layout,
    category: "GENERAL",
    ...overrides,
  };
}

describe("computeFrameSlots", () => {
  it("computes 4 vertical slots for 1x4 layout", () => {
    const { w, h, slots } = computeFrameSlots(makeFrame("1x4"));
    expect(w).toBe(600);
    expect(h).toBe(1800);
    expect(slots).toHaveLength(4);
    expect(slots[0].y).toBeLessThan(slots[1].y);
    expect(slots[0].x).toBe(slots[1].x);
  });

  it("computes 4 grid slots for 2x2 layout", () => {
    const { slots } = computeFrameSlots(makeFrame("2x2"));
    expect(slots).toHaveLength(4);
    expect(slots[0].x).toBeLessThan(slots[1].x);
    expect(slots[0].y).toBe(slots[1].y);
    expect(slots[2].y).toBeGreaterThan(slots[0].y);
  });

  it("computes 1 full slot for 1x1 layout", () => {
    const { slots } = computeFrameSlots(makeFrame("1x1"));
    expect(slots).toHaveLength(1);
    expect(slots[0].w).toBeGreaterThan(0);
    expect(slots[0].h).toBeGreaterThan(0);
  });

  it("computes 6 slots (3x2) for 6-cut layout", () => {
    const { w, h, slots } = computeFrameSlots(makeFrame("6-cut"));
    expect(w).toBe(1200);
    expect(h).toBe(840);
    expect(slots).toHaveLength(6);
    expect(slots[0].x).toBeLessThan(slots[1].x);
    expect(slots[1].x).toBeLessThan(slots[2].x);
    expect(slots[3].y).toBeGreaterThan(slots[0].y);
  });

  it("computes 9 slots (3x3) for 9-cut layout", () => {
    const { w, h, slots } = computeFrameSlots(makeFrame("9-cut"));
    expect(w).toBe(1080);
    expect(h).toBe(1240);
    expect(slots).toHaveLength(9);
    expect(slots[6].y).toBeGreaterThan(slots[3].y);
    expect(slots[3].y).toBeGreaterThan(slots[0].y);
  });

  it("uses customMetrics.imageSlots directly when provided", () => {
    const customSlots = [{ x: 10, y: 20, w: 300, h: 400 }];
    const result = computeFrameSlots(
      makeFrame("1x4", {
        customMetrics: {
          w: 500,
          h: 600,
          pt: 0,
          pb: 0,
          pl: 0,
          pr: 0,
          rowGap: 0,
          imageSlots: customSlots,
        },
      }),
    );
    expect(result.w).toBe(500);
    expect(result.h).toBe(600);
    expect(result.slots).toEqual(customSlots);
  });
});
