/**
 * Room-size check from the US EPA "Guide to Air Cleaners in the Home" (2nd ed.) sizing chart for particle
 * removal: minimum CADR = 0.65 cfm per square foot of room area (100 ft² → 65 cfm … 600 ft² → 390 cfm),
 * calculated for an 8-foot ceiling. For other ceiling heights we use the room volume: the floor area that
 * would hold the same volume under an 8-foot ceiling.
 */
export const EPA_CFM_PER_FT2 = 0.65;
const FT3_PER_M3 = 35.3147;

export function epaSizing(cadrCfm: number, volumeM3: number) {
  const equivFt2 = (volumeM3 * FT3_PER_M3) / 8;
  const neededCfm = EPA_CFM_PER_FT2 * equivFt2;
  return {
    equivFt2,
    neededCfm,
    ok: cadrCfm >= neededCfm,
    /** Largest room (ft², 8-ft ceiling) this CADR covers by the chart. */
    maxFt2: cadrCfm / EPA_CFM_PER_FT2,
  };
}
