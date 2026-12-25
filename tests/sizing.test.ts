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

import { settleMinutes } from "@/lib/system";
describe("time to clear a room", () => {
  it("uses the mass-balance time constant", () => {
    // 8.9 clean air changes/h + 0.5 leakage + 0.2 deposition: tau = 1/9.6 h = 6.25 min; 90% takes tau·ln10
    expect(settleMinutes(8.9)).toBeCloseTo(6.25 * Math.log(10), 6);
    expect(settleMinutes(8.9, 0.5, 0.2, 0.5)).toBeCloseTo(6.25 * Math.log(2), 6);
  });
  it("takes longer with less clean air", () => {
    expect(settleMinutes(2)).toBeGreaterThan(settleMinutes(8));
  });
});
