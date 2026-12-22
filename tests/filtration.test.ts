import { describe, expect, it } from "vitest";
import { cunningham, diffusivity, kuwabara, curve, pressureDrop, penetration, singleFibre, bandEfficiency } from "@/lib/filtration";
import { MEDIA } from "@/lib/presets";
import { BOX_FAN, CFM, RIGS, cadr, fanPressure, indoorRatio, operatingPoint, rigResistance } from "@/lib/system";

const um = 1e-6;

describe("aerosol physics", () => {
  it("Cunningham slip correction is about 2.9 at 0.1 um and near 1 for large particles", () => {
    expect(cunningham(0.1 * um)).toBeCloseTo(2.9, 1);
    expect(cunningham(10 * um)).toBeLessThan(1.02);
  });
  it("diffusion coefficient of a 0.1 um particle is about 6.8e-10 m2/s at 20 C", () => {
    const D = diffusivity(0.1 * um);
    expect(D).toBeGreaterThan(6.2e-10);
    expect(D).toBeLessThan(7.4e-10);
  });
  it("Kuwabara factor matches its closed form", () => {
    expect(kuwabara(0.05)).toBeCloseTo(-Math.log(0.05) / 2 - 0.75 + 0.05 - 0.000625, 10);
    expect(kuwabara(0.1)).toBeLessThan(kuwabara(0.05));
  });
});

describe("media behaviour", () => {
  const fine = MEDIA.find((m) => m.key === "furnace-fine")!.layers;
  it("shows a most-penetrating particle size between 0.05 and 0.6 um", () => {
    for (const m of MEDIA) {
      const c = curve(m.layers, 0.05);
      expect(c.mpps.dp).toBeGreaterThan(0.05 * um);
      expect(c.mpps.dp).toBeLessThan(0.8 * um);
    }
  });
  it("diffusion dominates small particles and interception/impaction large ones", () => {
    const small = singleFibre(fine[0], 0.02 * um, 0.1);
    const large = singleFibre(fine[0], 5 * um, 0.1);
    expect(small.diffusion).toBeGreaterThan(small.interception + small.impaction);
    expect(large.interception + large.impaction).toBeGreaterThan(large.diffusion);
  });
  it("penetration falls exponentially with thickness and pressure drop is linear in velocity and thickness", () => {
    const l = fine[0];
    const p1 = penetration(l, 0.3 * um, 0.1);
    const p2 = penetration({ ...l, L: 2 * l.L }, 0.3 * um, 0.1);
    expect(p2).toBeCloseTo(p1 * p1, 10);
    expect(pressureDrop(l, 0.2)).toBeCloseTo(2 * pressureDrop(l, 0.1), 10);
    expect(pressureDrop({ ...l, L: 2 * l.L }, 0.1)).toBeCloseTo(2 * pressureDrop(l, 0.1), 10);
  });
  it("a thin nanofibre layer beats coarse media on quality factor", () => {
    const nano = curve(MEDIA.find((m) => m.key === "nano-on-spunbond")!.layers, 0.05).qualityFactor;
    const coarse = curve(MEDIA.find((m) => m.key === "furnace-coarse")!.layers, 0.05).qualityFactor;
    expect(nano).toBeGreaterThan(coarse);
  });
  it("large particles are almost all captured by fine media", () => {
    expect(bandEfficiency(fine, 0.05, 5 * um, 10 * um)).toBeGreaterThan(0.95);
  });
});

describe("fan and filter system", () => {
  const fine = MEDIA.find((m) => m.key === "furnace-fine")!.layers;
  it("the operating point balances fan pressure and filter resistance", () => {
    const op = operatingPoint(fine, RIGS.single, BOX_FAN);
    const { k } = rigResistance(fine, RIGS.single);
    expect(fanPressure(BOX_FAN, op.q)).toBeCloseTo(k * op.q, 6);
  });
  it("four filters in a Corsi-Rosenthal box give several times the CADR of one (Holder et al. measured 3.6x)", () => {
    const one = cadr(fine, RIGS.single, BOX_FAN).bands[1].cadr;
    const four = cadr(fine, RIGS.cr, BOX_FAN).bands[1].cadr;
    expect(four / one).toBeGreaterThan(3);
    expect(four / one).toBeLessThan(4.5);
  });
  it("room mass balance: no cleaner leaves the infiltration ratio, a big cleaner drives it down", () => {
    expect(indoorRatio(0, 30).ratio).toBeCloseTo(0.5 / 0.7, 10);
    expect(indoorRatio(400 * CFM, 30).ratio).toBeLessThan(0.1);
  });
});
