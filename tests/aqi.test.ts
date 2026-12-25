import { describe, expect, it } from "vitest";
import { aqiToPm25, PM25_AQI, pm25ToAqi } from "@/lib/aqi";

describe("PM2.5 AQI", () => {
  it("hits every breakpoint in both directions", () => {
    for (const b of PM25_AQI) for (const i of [0, 1]) {
      expect(aqiToPm25(b.aqi[i])).toBeCloseTo(b.pm[i], 6);
      expect(pm25ToAqi(b.pm[i])).toEqual({ aqi: b.aqi[i], name: b.name });
    }
  });
  it("round-trips readings, including past 500", () => {
    for (const a of [12, 75, 130, 180, 250, 420, 600]) expect(Math.abs(pm25ToAqi(aqiToPm25(a)).aqi - a)).toBeLessThanOrEqual(1);
  });
  it("turns a share of outdoor smoke into an indoor reading", () => {
    // AQI 200 is 125.4 µg/m³ outdoors; 5% of it is 6.2 µg/m³ indoors
    expect(pm25ToAqi(aqiToPm25(200) * 0.05)).toEqual({ aqi: 34, name: "Good" });
  });
});
