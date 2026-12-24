import { describe, expect, it } from "vitest";
import { FILTER_PRESETS, getFilterPreset } from "../features/photobooth/filters";

describe("filters", () => {
  it("defines 5 Season 2 filter presets with unique IDs", () => {
    expect(FILTER_PRESETS).toHaveLength(5);
    const ids = FILTER_PRESETS.map((p) => p.id);
    expect(new Set(ids).size).toBe(5);
    expect(ids).toEqual([
      "original",
      "film-warm",
      "bw-classic",
      "cool-winter",
      "vintage-red",
    ]);
  });

  it("returns the matching preset with non-empty cssFilter", () => {
    const bw = getFilterPreset("bw-classic");
    expect(bw.label).toBe("B&W Classic");
    expect(bw.cssFilter).toContain("grayscale(1)");
  });

  it("falls back to original preset for unknown IDs", () => {
    // @ts-expect-error testing runtime fallback for invalid id
    const fallback = getFilterPreset("unknown-preset");
    expect(fallback.id).toBe("original");
  });
});
