/**
 * US EPA Air Quality Index for PM2.5, with the breakpoints in force since May 2024 (24-hour average, µg/m³).
 * FiberLab carries the last straight line on past 500, so extreme readings still convert.
 */
export const PM25_AQI = [
  { name: "Good", aqi: [0, 50], pm: [0, 9.0] },
  { name: "Moderate", aqi: [51, 100], pm: [9.1, 35.4] },
  { name: "Unhealthy for sensitive groups", aqi: [101, 150], pm: [35.5, 55.4] },
  { name: "Unhealthy", aqi: [151, 200], pm: [55.5, 125.4] },
  { name: "Very unhealthy", aqi: [201, 300], pm: [125.5, 225.4] },
  { name: "Hazardous", aqi: [301, 500], pm: [225.5, 325.4] },
] as const;

/** PM2.5 (µg/m³) for an AQI reading. */
export function aqiToPm25(aqi: number): number {
  const a = Math.max(0, Math.round(aqi));
  const b = PM25_AQI.find((x) => a <= x.aqi[1]) ?? PM25_AQI[PM25_AQI.length - 1];
  return b.pm[0] + ((a - b.aqi[0]) / (b.aqi[1] - b.aqi[0])) * (b.pm[1] - b.pm[0]);
}

/** AQI and its category for a PM2.5 level; EPA truncates the level to 0.1 µg/m³ first. */
export function pm25ToAqi(pm: number): { aqi: number; name: string } {
  const c = Math.floor(Math.max(0, pm) * 10 + 1e-6) / 10;
  const b = PM25_AQI.find((x) => c <= x.pm[1]) ?? PM25_AQI[PM25_AQI.length - 1];
  return { aqi: Math.round(b.aqi[0] + ((c - b.pm[0]) / (b.pm[1] - b.pm[0])) * (b.aqi[1] - b.aqi[0])), name: b.name };
}
