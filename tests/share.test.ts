import { describe, expect, it } from "vitest";
import { DEFAULT_DESIGN, fromQuery, toQuery } from "@/lib/share";

const keys = ["furnace-fine", "glass-hepa"];
describe("design links", () => {
  it("round-trips a design", () => {
    const d = { ...DEFAULT_DESIGN, room: 65.3, unit: "m" as const, ceiling: 2.6, filters: 1, media: "glass-hepa" };
    expect(fromQuery(new URLSearchParams(toQuery(d)), keys)).toEqual(d);
  });
  it("falls back to defaults for missing, malformed or out-of-range values", () => {
    const d = fromQuery(new URLSearchParams("room=abc&pleat=99&unit=yards&media=paper&filters=2&inf=1.5"), keys);
    expect(d.room).toBe(40);
    expect(d.pleat).toBe(5);
    expect(d.unit).toBe("ft");
    expect(d.media).toBe("furnace-fine");
    expect(d.filters).toBe(1);
    expect(d.inf).toBe(1.5);
  });
  it("gives the default design for an empty query", () => {
    expect(fromQuery(new URLSearchParams(""), keys)).toEqual(DEFAULT_DESIGN);
  });
});
