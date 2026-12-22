import { NextResponse } from "next/server";
import { curve, mediaPenetration, singleFibre, sizes, bandEfficiency } from "@/lib/filtration";
import { parseLayers, parseNum } from "@/lib/validate";

export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Request body must be JSON." }, { status: 400 });
  }
  const layers = parseLayers(b.layers);
  if (typeof layers === "string") return NextResponse.json({ ok: false, error: layers }, { status: 400 });
  const U = parseNum(b.faceVelocityCm, 0.5, 300, 5) / 100;
  const rho = parseNum(b.rho, 300, 3000, 1000);
  const c = curve(layers, U, rho);
  const main = layers.reduce((a, l) => (l.df < a.df ? l : a), layers[0]);
  const mech = sizes(61).map((dp) => ({ dp, ...singleFibre(main, dp, U, rho), eff: 1 - mediaPenetration(layers, dp, U, rho) }));
  return NextResponse.json({
    ok: true,
    curve: c.pts,
    mpps: c.mpps,
    pressureDrop: c.pressureDrop,
    qualityFactor: c.qualityFactor,
    mechanisms: mech,
    bands: [
      { label: "0.1–0.3 µm", eff: bandEfficiency(layers, U, 0.1e-6, 0.3e-6, rho) },
      { label: "0.3–1 µm", eff: bandEfficiency(layers, U, 0.3e-6, 1e-6, rho) },
      { label: "1–3 µm", eff: bandEfficiency(layers, U, 1e-6, 3e-6, rho) },
      { label: "3–10 µm", eff: bandEfficiency(layers, U, 3e-6, 10e-6, rho) },
    ],
  });
}
