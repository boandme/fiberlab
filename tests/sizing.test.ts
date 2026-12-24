import { describe, expect, it } from "vitest";
import { epaSizing } from "@/lib/sizing";

describe("EPA room sizing", () => {
  it("reproduces the chart rows (8-ft ceiling)", () => {
    // 300 ft² × 8 ft = 2400 ft³ = 67.96 m³ → 195 cfm
    const v = 2400 / 35.3147;
    expect(epaSizing(195, v).neededCfm).toBeCloseTo(195, 6);
    expect(epaSizing(195, v).ok).toBe(true);
    expect(epaSizing(194, v).ok).toBe(false);
  });
  it("gives the largest room a CADR covers", () => {
    expect(epaSizing(390, 40).maxFt2).toBeCloseTo(600, 6);
  });
});
