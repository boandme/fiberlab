import { NextResponse } from "next/server";
import { cadr, fanPressure, indoorRatio, rigResistance, CFM } from "@/lib/system";
import { parseFan, parseLayers, parseNum, parseRig } from "@/lib/validate";

export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Request body must be JSON." }, { status: 400 });
  }
  const layers = parseLayers(b.layers);
  if (typeof layers === "string") return NextResponse.json({ ok: false, error: layers }, { status: 400 });
  const fan = parseFan(b.fan);
  const rig = parseRig(b.rig);
  const volume = parseNum(b.roomM3, 5, 2000, 40);
  const ach = parseNum(b.infiltrationAch, 0.05, 5, 0.5);
  const res = cadr(layers, rig, fan);
  const { k } = rigResistance(layers, rig);
  const pts = Array.from({ length: 41 }, (_, i) => {
    const q = (fan.qMax * i) / 40;
    return { cfm: q / CFM, fan: Math.max(0, fanPressure(fan, q)), filter: k * q + rig.housingK * q * q };
  });
  const room = res.bands.map((bd) => ({ label: bd.label, ...indoorRatio(bd.cadr, volume, ach) }));
  const noCleaner = indoorRatio(0, volume, ach).ratio;
  return NextResponse.json({
    ok: true,
    flowCfm: res.q / CFM,
    pressureDrop: res.dp,
    mediaVelocityCm: res.faceVelocity * 100,
    mediaAreaM2: res.mediaArea,
    bands: res.bands.map((bd) => ({ label: bd.label, efficiency: bd.efficiency, cadrCfm: bd.cadr / CFM })),
    curve: pts,
    room,
    noCleaner,
  });
}
