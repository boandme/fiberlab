import { describe, expect, it } from "vitest";
import { buildParts, convertCeiling, presetLabel, ROOM_PRESETS, toArea, toVolumeM3 } from "@/lib/room";

describe("room size", () => {
  it("converts floor area and ceiling to volume and back", () => {
    expect(toVolumeM3(144, 8, "ft")).toBeCloseTo(32.62, 2);
    expect(toVolumeM3(20, 2.5, "m")).toBe(50);
    expect(toArea(toVolumeM3(320, 8, "ft"), 8, "ft")).toBeCloseTo(320, 6);
    expect(toArea(40, 0, "m")).toBe(0);
  });
  it("40 m³ is about 177 ft² under an 8-foot ceiling, matching the EPA check", () => {
    expect(toArea(40, 8, "ft")).toBeCloseTo(176.6, 1);
  });
  it("converts ceiling heights", () => {
    expect(convertCeiling(8, "ft", "m")).toBeCloseTo(2.438, 3);
    expect(convertCeiling(2.438, "m", "ft")).toBeCloseTo(8, 2);
    expect(convertCeiling(3, "m", "m")).toBe(3);
  });
  it("presets fall inside the room range the API accepts (5 to 2000 m³)", () => {
    for (const p of ROOM_PRESETS) {
      const v = toVolumeM3(p.areaFt2, p.ceilingFt, "ft");
      expect(v).toBeGreaterThan(10);
      expect(v).toBeLessThan(250);
    }
  });
  it("lists a base only for multi-filter builds", () => {
    expect(buildParts(1)).toHaveLength(3);
    expect(buildParts(4)[0]).toMatch(/^4 × /);
    expect(buildParts(4).some((p) => p.includes("cardboard"))).toBe(true);
  });
});

describe("preset labels", () => {
  it("shows the room in metres when metres are chosen", () => {
    expect(presetLabel(ROOM_PRESETS[0], "ft")).toBe("Bedroom, 12 × 12 ft");
    expect(presetLabel(ROOM_PRESETS[0], "m")).toBe("Bedroom, 3.7 × 3.7 m");
    expect(presetLabel(ROOM_PRESETS[1], "m")).toBe("Living room, 4.9 × 6.1 m");
  });
});
