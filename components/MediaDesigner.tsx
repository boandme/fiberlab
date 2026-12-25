"use client";
import { apiFetch } from "@/lib/api-client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { LogChart } from "./LogChart";
import { MEDIA } from "@/lib/presets";

interface UiLayer { dfUm: number; alpha: number; Lmm: number }
const toUi = (key: string): UiLayer[] => MEDIA.find((m) => m.key === key)!.layers.map((l) => ({ dfUm: +(l.df * 1e6).toPrecision(3), alpha: l.alpha, Lmm: +(l.L * 1e3).toPrecision(3) }));

interface Res {
  ok: true;
  curve: { dp: number; eff: number }[];
  mpps: { dp: number; eff: number };
  pressureDrop: number;
  qualityFactor: number;
  mechanisms: { dp: number; diffusion: number; interception: number; impaction: number; interaction: number; total: number }[];
  bands: { label: string; eff: number }[];
}

async function run(layers: UiLayer[], U: number, signal?: AbortSignal): Promise<Res | null> {
  const r = await apiFetch("/api/media", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ layers, faceVelocityCm: U }), signal });
  const d = await r.json();
  return d.ok ? d : null;
}

export function MediaDesigner() {
  const [preset, setPreset] = useState("furnace-fine");
  const [layers, setLayers] = useState<UiLayer[]>(toUi("furnace-fine"));
  const [U, setU] = useState(5);
  const [cmpKey, setCmpKey] = useState("nano-on-spunbond");
  const [res, setRes] = useState<Res | null>(null);
  const [cmp, setCmp] = useState<Res | null>(null);

  useEffect(() => {
    const c = new AbortController();
    const t = setTimeout(() => {
      run(layers, U, c.signal).then(setRes).catch(() => {});
      run(toUi(cmpKey), U, c.signal).then(setCmp).catch(() => {});
    }, 120);
    return () => { c.abort(); clearTimeout(t); };
  }, [layers, U, cmpKey]);

  const setL = (i: number, k: keyof UiLayer, v: number) => setLayers(layers.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  const pct = (x: number) => `${(x * 100).toFixed(x > 0.999 ? 2 : 1)}%`;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <aside className="space-y-4 lg:col-span-4 xl:col-span-3">
        <div className="sheet space-y-4 p-4">
          <div>
            <label className="label" htmlFor="preset">Start from</label>
            <select id="preset" className="field" value={preset} onChange={(e) => { setPreset(e.target.value); setLayers(toUi(e.target.value)); }}>
              {MEDIA.map((m) => <option key={m.key} value={m.key}>{m.name}</option>)}
            </select>
            <p className="mt-1 text-sm text-muted">{MEDIA.find((m) => m.key === preset)?.description}</p>
          </div>
          {layers.map((l, i) => (
            <fieldset key={i} className="border border-rule p-3">
              <legend className="cond px-1 font-semibold">Layer {i + 1}{i === 0 ? " (air enters here)" : ""}</legend>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="label" htmlFor={`df${i}`}>Fibre µm</label>
                  <input id={`df${i}`} type="number" step="0.1" min="0.05" className="field tabular" value={l.dfUm} onChange={(e) => setL(i, "dfUm", Number(e.target.value))} />
                </div>
                <div>
                  <label className="label" htmlFor={`a${i}`}>Solidity</label>
                  <input id={`a${i}`} type="number" step="0.01" min="0.005" max="0.4" className="field tabular" value={l.alpha} onChange={(e) => setL(i, "alpha", Number(e.target.value))} />
                </div>
                <div>
                  <label className="label" htmlFor={`L${i}`}>Thick mm</label>
                  <input id={`L${i}`} type="number" step="0.05" min="0.0005" className="field tabular" value={l.Lmm} onChange={(e) => setL(i, "Lmm", Number(e.target.value))} />
                </div>
              </div>
              {i === 0 && <p className="mt-2 text-sm text-muted">Solidity is the share of the layer that is fibre: 0.06 means 6% fibre, 94% air.</p>}
              {layers.length > 1 && <button type="button" className="link mt-2 text-sm" onClick={() => setLayers(layers.filter((_, j) => j !== i))}>Remove layer</button>}
            </fieldset>
          ))}
          {layers.length < 3 && (
            <button type="button" className="btn btn-ghost w-full text-sm" onClick={() => setLayers([...layers, { dfUm: 0.3, alpha: 0.05, Lmm: 0.002 }])}>+ Add a nanofibre layer</button>
          )}
          <div>
            <label className="label flex justify-between gap-2" htmlFor="U"><span>Air speed through the media</span><span className="fig font-medium">{U} cm/s</span></label>
            <input id="U" type="range" min={1} max={50} value={U} onChange={(e) => setU(Number(e.target.value))} className="w-full" />
            <p className="text-sm text-muted">In the four-filter cube on the air-cleaner page the media sees about 6 cm/s.</p>
          </div>
          <div>
            <label className="label" htmlFor="cmp">Compare with</label>
            <select id="cmp" className="field" value={cmpKey} onChange={(e) => setCmpKey(e.target.value)}>
              {MEDIA.map((m) => <option key={m.key} value={m.key}>{m.name}</option>)}
            </select>
          </div>
        </div>
      </aside>
      <div className="space-y-6 lg:col-span-8 xl:col-span-9">
        {res && (
          <>
            <dl className="grid grid-cols-2 gap-px border border-rule bg-rule lg:grid-cols-4">
              {[
                ["Most penetrating size", `${(res.mpps.dp * 1e6).toFixed(2)} µm`, `efficiency there ${pct(res.mpps.eff)}`],
                ["Efficiency 0.3–1 µm", pct(res.bands[1].eff), "smoke and many respiratory particles"],
                ["Pressure drop", `${res.pressureDrop.toFixed(1)} Pa`, `at ${U} cm/s through the media`],
                ["Quality factor", `${(res.qualityFactor * 1000).toFixed(1)}`, "×10⁻³ per Pa; higher is better"],
              ].map(([l, v, s]) => (
                <div key={l} className="bg-sheet p-4">
                  <dt className="text-sm font-medium text-muted">{l}</dt>
                  <dd className="cond fig mt-1 text-3xl font-bold">{v}</dd>
                  <dd className="text-sm text-muted">{s}</dd>
                </div>
              ))}
            </dl>
            {cmp && <Verdict res={res} cmp={cmp} cmpName={MEDIA.find((m) => m.key === cmpKey)!.name} />}
            <section className="sheet p-4 sm:p-6" aria-labelledby="eff-h">
              <h2 id="eff-h" className="text-xl font-semibold">Capture efficiency by particle size</h2>
              <LogChart
                title="Filtration efficiency versus particle diameter"
                yMin={0}
                yMax={1}
                yLabel="efficiency"
                yFmt={(v) => `${Math.round(v * 100)}%`}
                marker={{ x: res.mpps.dp * 1e6, label: `MPPS ${(res.mpps.dp * 1e6).toFixed(2)} µm` }}
                series={[
                  { label: "your media", color: "#0a5c6b", width: 3, pts: res.curve.map((p) => ({ x: p.dp * 1e6, y: p.eff })) },
                  ...(cmp ? [{ label: MEDIA.find((m) => m.key === cmpKey)!.name, color: "#5d6669", dashed: true, pts: cmp.curve.map((p) => ({ x: p.dp * 1e6, y: p.eff })) }] : []),
                ]}
              />
              {cmp && (
                <p className="fig mt-2 text-sm text-muted">
                  Comparison: {pct(cmp.bands[1].eff)} at 0.3–1 µm for {cmp.pressureDrop.toFixed(1)} Pa (quality factor {(cmp.qualityFactor * 1000).toFixed(1)}).
                </p>
              )}
            </section>
            <section className="sheet p-4 sm:p-6" aria-labelledby="mech-h">
              <h2 id="mech-h" className="text-xl font-semibold">Why there is a weakest size: capture mechanisms on the finest fibre</h2>
              <p className="mt-1 text-muted">Single-fibre efficiency by mechanism (log scale). Diffusion catches the smallest particles, interception and impaction the largest; the gap between them is the most penetrating size.</p>
              <LogChart
                title="Single-fibre efficiency by mechanism"
                yLog
                yMin={1e-4}
                yMax={2}
                yLabel="single-fibre efficiency"
                yFmt={(v) => (v >= 1 ? String(v) : v.toExponential(0))}
                series={[
                  { label: "diffusion", color: "#2f6f3e", pts: res.mechanisms.map((m) => ({ x: m.dp * 1e6, y: m.diffusion })) },
                  { label: "interception", color: "#9b4410", pts: res.mechanisms.map((m) => ({ x: m.dp * 1e6, y: m.interception })) },
                  { label: "impaction", color: "#9b4410", dashed: true, pts: res.mechanisms.map((m) => ({ x: m.dp * 1e6, y: Math.max(m.impaction, 1e-6) })) },
                  { label: "diffusion–interception", color: "#5d6669", dashed: true, pts: res.mechanisms.map((m) => ({ x: m.dp * 1e6, y: m.interaction })) },
                  { label: "total", color: "#1b2124", width: 3, pts: res.mechanisms.map((m) => ({ x: m.dp * 1e6, y: m.total })) },
                ]}
              />
            </section>
            <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-clean bg-clean-tint px-4 py-4 sm:px-6">
              <span>Mechanical capture only: charged (electret) media perform better than this model at the same pressure drop.</span>
              <Link className="btn btn-primary" href={`/system?layers=${encodeURIComponent(JSON.stringify(layers))}`}>Put this media in an air cleaner</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Verdict({ res, cmp, cmpName }: { res: Res; cmp: Res; cmpName: string }) {
  const q = res.qualityFactor / cmp.qualityFactor;
  const e = res.bands[1].eff - cmp.bands[1].eff;
  const better = q >= 1;
  return (
    <p className="border-t-2 border-ink pt-3 text-base sm:text-lg" aria-live="polite">
      <strong>What it means:</strong> against {cmpName.toLowerCase()}, your media catches{" "}
      <span className="fig">{Math.abs(e * 100).toFixed(1)}</span> percentage points {e >= 0 ? "more" : "fewer"} of the smoke-size particles, and its quality factor is{" "}
      <span className="fig">{q.toFixed(2)}×</span> the comparison&apos;s, so it is the {better ? "better" : "worse"} trade of capture for breathing resistance.
      {res.mpps.eff < 0.5 && " Over half the particles near its weakest size get through in one pass, so in a device it relies on recirculating the room air many times."}
    </p>
  );
}
