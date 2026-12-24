"use client";
import { apiFetch } from "@/lib/api-client";
import { useEffect, useState } from "react";
import { MEDIA } from "@/lib/presets";
import { epaSizing } from "@/lib/sizing";

interface UiLayer { dfUm: number; alpha: number; Lmm: number }
interface Res {
  ok: true;
  flowCfm: number;
  pressureDrop: number;
  mediaVelocityCm: number;
  mediaAreaM2: number;
  bands: { label: string; efficiency: number; cadrCfm: number }[];
  curve: { cfm: number; fan: number; filter: number }[];
  room: { label: string; ratio: number; cleanAch: number }[];
  noCleaner: number;
}

const toUi = (key: string): UiLayer[] => MEDIA.find((m) => m.key === key)!.layers.map((l) => ({ dfUm: +(l.df * 1e6).toPrecision(3), alpha: l.alpha, Lmm: +(l.L * 1e3).toPrecision(3) }));
const FACE = 0.508 * 0.508;

function FanChart({ r }: { r: Res }) {
  const W = 1000, H = 300, M = { l: 56, r: 16, t: 16, b: 44 };
  const xMax = Math.max(...r.curve.map((c) => c.cfm));
  const yMax = Math.max(...r.curve.map((c) => c.fan)) * 1.15;
  const sx = (x: number) => M.l + (x / xMax) * (W - M.l - M.r);
  const sy = (y: number) => H - M.b - (Math.min(y, yMax) / yMax) * (H - M.t - M.b);
  const path = (k: "fan" | "filter") => r.curve.map((c, i) => `${i ? "L" : "M"}${sx(c.cfm).toFixed(1)} ${sy(c[k]).toFixed(1)}`).join("");
  const xt = [0, 500, 1000, 1500, 2000, 2500, 3000].filter((x) => x <= xMax);
  const yt = Array.from({ length: 5 }, (_, i) => Math.round((yMax * i) / 4));
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Fan curve and filter resistance; the operating point is where they cross">
        {yt.map((y) => <g key={y}><line x1={M.l} x2={W - M.r} y1={sy(y)} y2={sy(y)} stroke="#e7e9ec" /><text x={M.l - 8} y={sy(y) + 4} textAnchor="end" fontSize="12" fill="#4d5a6b">{y}</text></g>)}
        {xt.map((x) => <g key={x}><line x1={sx(x)} x2={sx(x)} y1={M.t} y2={H - M.b} stroke="#eef0f2" /><text x={sx(x)} y={H - M.b + 18} textAnchor="middle" fontSize="12" fill="#4d5a6b">{x}</text></g>)}
        <path d={path("fan")} fill="none" stroke="#172126" strokeWidth="2.4" />
        <path d={path("filter")} fill="none" stroke="#5b3fd6" strokeWidth="2.4" />
        <circle cx={sx(r.flowCfm)} cy={sy(r.pressureDrop)} r="7" fill="#c2410c" />
        <text x={sx(r.flowCfm) + 10} y={sy(r.pressureDrop) - 10} fontSize="13" fontWeight="600" fill="#c2410c">{Math.round(r.flowCfm)} CFM at {r.pressureDrop.toFixed(1)} Pa</text>
        <text x={14} y={(H - M.b + M.t) / 2} transform={`rotate(-90 14 ${(H - M.b + M.t) / 2})`} textAnchor="middle" fontSize="12" fill="#4d5a6b">pressure (Pa)</text>
        <text x={(W + M.l) / 2} y={H - 6} textAnchor="middle" fontSize="12" fill="#4d5a6b">airflow (CFM)</text>
      </svg>
      <figcaption className="mt-1 flex flex-wrap gap-x-5 text-xs text-muted">
        <span className="flex items-center gap-1.5"><svg width="18" height="8" aria-hidden="true"><path d="M0 4h18" stroke="#172126" strokeWidth="2.5" /></svg>fan curve</span>
        <span className="flex items-center gap-1.5"><svg width="18" height="8" aria-hidden="true"><path d="M0 4h18" stroke="#5b3fd6" strokeWidth="2.5" /></svg>filter resistance</span>
        <span className="flex items-center gap-1.5"><svg width="10" height="10" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="#c2410c" /></svg>operating point</span>
      </figcaption>
    </figure>
  );
}

export function SystemDesigner({ initialLayers }: { initialLayers?: UiLayer[] }) {
  const [layers, setLayers] = useState<UiLayer[]>(initialLayers ?? toUi("furnace-fine"));
  const [mediaKey, setMediaKey] = useState(initialLayers ? "custom" : "furnace-fine");
  const [filters, setFilters] = useState(4);
  const [pleat, setPleat] = useState(5);
  const [p0, setP0] = useState(40);
  const [qMax, setQMax] = useState(2000);
  const [room, setRoom] = useState(40);
  const [inf, setInf] = useState(0.5);
  const [res, setRes] = useState<Res | null>(null);
  const [one, setOne] = useState<Res | null>(null);

  useEffect(() => {
    const c = new AbortController();
    const body = (n: number) => JSON.stringify({ layers, rig: { filters: n, faceAreaM2: FACE, pleatFactor: pleat }, fan: { p0, qMaxCfm: qMax }, roomM3: room, infiltrationAch: inf });
    const t = setTimeout(() => {
      apiFetch("/api/system", { method: "POST", headers: { "Content-Type": "application/json" }, body: body(filters), signal: c.signal }).then((r) => r.json()).then((d) => d.ok && setRes(d)).catch(() => {});
      apiFetch("/api/system", { method: "POST", headers: { "Content-Type": "application/json" }, body: body(1), signal: c.signal }).then((r) => r.json()).then((d) => d.ok && setOne(d)).catch(() => {});
    }, 120);
    return () => { c.abort(); clearTimeout(t); };
  }, [layers, filters, pleat, p0, qMax, room, inf]);

  const num = (id: string, label: string, v: number, set: (n: number) => void, min: number, max: number, step: number, unit: string) => (
    <div>
      <label className="label" htmlFor={id}>{label} <span className="normal-case tabular">{v} {unit}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(Number(e.target.value))} className="w-full accent-[#5b3fd6]" />
    </div>
  );
  const pm1 = res?.bands[1];
  const pm1one = one?.bands[1];

  return (
    <div className="grid gap-6 lg:grid-cols-4">
      <aside className="space-y-4 lg:col-span-1">
        <div className="card space-y-3 p-4">
          <div>
            <label className="label" htmlFor="media">Filter media</label>
            <select id="media" className="field" value={mediaKey} onChange={(e) => { setMediaKey(e.target.value); if (e.target.value !== "custom") setLayers(toUi(e.target.value)); }}>
              {initialLayers && <option value="custom">From the media designer</option>}
              {MEDIA.map((m) => <option key={m.key} value={m.key}>{m.name}</option>)}
            </select>
          </div>
          <fieldset>
            <legend className="label">Design</legend>
            <div className="flex gap-2">
              {[[1, "1 filter on a fan"], [4, "4-filter cube"]].map(([n, l]) => (
                <button key={n} className={`btn flex-1 text-xs ${filters === n ? "btn-primary" : "btn-ghost"}`} aria-pressed={filters === n} onClick={() => setFilters(n as number)}>{l}</button>
              ))}
            </div>
            <p className="mt-1 text-xs text-muted">20″ × 20″ filters. The 4-filter cube is the Corsi–Rosenthal box design.</p>
          </fieldset>
          {num("pleat", "Pleat factor (media/face area)", pleat, setPleat, 1, 12, 0.5, "×")}
          {num("p0", "Fan shut-off pressure", p0, setP0, 10, 150, 5, "Pa")}
          {num("qmax", "Fan free-air flow", qMax, setQMax, 500, 3000, 100, "CFM")}
          {num("room", "Room volume", room, setRoom, 10, 200, 5, "m³")}
          {num("inf", "Outdoor air leakage", inf, setInf, 0.1, 2, 0.1, "ACH")}
        </div>
        <p className="text-xs text-muted">Fan curve values are illustrative for a box fan on high; check your fan&apos;s data if available.</p>
      </aside>
      <div className="space-y-5 lg:col-span-3">
        {res && pm1 && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="card p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Airflow</p>
                <p className="mt-1 text-3xl font-semibold tabular text-brand">{Math.round(res.flowCfm)} CFM</p>
                <p className="text-xs text-muted tabular">{res.mediaVelocityCm.toFixed(1)} cm/s through {res.mediaAreaM2.toFixed(1)} m² of media</p>
              </div>
              <div className="card p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Clean air <span className="normal-case">(0.3–1 µm)</span></p>
                <p className="mt-1 text-3xl font-semibold tabular text-sage">{Math.round(pm1.cadrCfm)} CFM</p>
                <p className="text-xs text-muted tabular">{(pm1.efficiency * 100).toFixed(0)}% single-pass efficiency</p>
              </div>
              <div className="card p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Indoor smoke, steady state</p>
                <p className="mt-1 text-3xl font-semibold tabular">{Math.round(res.room[1].ratio * 100)}% <span className="text-base font-normal text-muted">of outdoors</span></p>
                <p className="text-xs text-muted tabular">vs {Math.round(res.noCleaner * 100)}% with no cleaner · {res.room[1].cleanAch.toFixed(1)} clean air changes/h</p>
              </div>
            </div>
            <SizeCheck cadrCfm={pm1.cadrCfm} room={room} />
            <section className="card p-4 sm:p-5" aria-labelledby="fan-h">
              <h2 id="fan-h" className="font-semibold">Where the fan meets the filter</h2>
              <p className="text-sm text-muted">More media area means less resistance at the same flow, so the operating point slides right. This is why multi-filter boxes move so much more air.</p>
              <FanChart r={res} />
            </section>
            <div className="grid gap-5 lg:grid-cols-2">
              <section className="card overflow-hidden" aria-labelledby="cadr-h">
                <h2 id="cadr-h" className="border-b border-line px-5 py-3 font-semibold">Clean air delivery rate by particle size</h2>
                <table className="w-full text-sm tabular">
                  <caption className="sr-only">CADR by size band for this design and for a single filter</caption>
                  <thead className="bg-paper text-left text-xs uppercase tracking-wide text-muted">
                    <tr><th scope="col" className="px-5 py-2">Size</th><th scope="col" className="px-3 py-2">This design</th><th scope="col" className="px-3 py-2">1 filter on a fan</th></tr>
                  </thead>
                  <tbody>
                    {res.bands.map((b, i) => (
                      <tr key={b.label} className="border-t border-line">
                        <th scope="row" className="px-5 py-2 text-left font-medium">{b.label}</th>
                        <td className="px-3 py-2 font-semibold">{Math.round(b.cadrCfm)} CFM</td>
                        <td className="px-3 py-2 text-muted">{one ? Math.round(one.bands[i].cadrCfm) : "–"} CFM</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
              <section className="card space-y-2 p-5 text-sm" aria-labelledby="val-h">
                <h2 id="val-h" className="font-semibold">Check against measurements</h2>
                {pm1one && (
                  <p>
                    The model gives the {filters === 4 ? "4-filter cube" : "current design"}{" "}
                    <strong className="tabular">{(pm1.cadrCfm / pm1one.cadrCfm).toFixed(1)}×</strong> the clean air of one filter on the same fan.
                    Holder et al. (Indoor Air 2022) measured <strong>3.6×</strong> (+261%) for a Corsi–Rosenthal box over a single MERV 13 filter.
                  </p>
                )}
                <p className="text-muted">
                  Their single-filter rig measured 111 CFM. This model gives {pm1one ? Math.round(pm1one.cadrCfm) : "–"} CFM because it only counts mechanical
                  capture. Real furnace filters carry electrostatic charge that boosts capture of sub-micron particles. Ratios between designs are more
                  reliable than absolute numbers.
                </p>
              </section>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function SizeCheck({ cadrCfm, room }: { cadrCfm: number; room: number }) {
  const z = epaSizing(cadrCfm, room);
  return (
    <section aria-labelledby="size-h" className={`rounded-xl border p-4 ${z.ok ? "border-sage/40 bg-sage-soft" : "border-coral/40 bg-coral-soft"}`}>
      <h2 id="size-h" className="font-semibold">
        <span className={z.ok ? "text-sage" : "text-coral"}>{z.ok ? "Big enough for this room" : "Too small for this room"}</span>{" "}
        <span className="font-normal text-muted">by the EPA sizing chart</span>
      </h2>
      <p className="mt-1 text-sm text-ink/80">
        A {room} m³ room is about {Math.round(z.equivFt2)} ft² under an 8-foot ceiling, which needs at least{" "}
        <strong className="text-ink tabular">{Math.round(z.neededCfm)} CFM</strong>. This design gives{" "}
        <strong className="text-ink tabular">{Math.round(cadrCfm)} CFM</strong> for 0.3–1 µm particles, enough for a room up to about{" "}
        <strong className="text-ink tabular">{Math.round(z.maxFt2 / 10) * 10} ft²</strong>.
        {!z.ok && " Add filters, a deeper pleat or a stronger fan, or use it in a smaller room."}
      </p>
      <p className="mt-1 text-xs text-muted">
        Chart: 0.65 CFM per ft² (US EPA, Guide to Air Cleaners in the Home, 2nd ed.). This model leaves out the electrostatic charge of real
        furnace filters, so its CADR is on the low side.
      </p>
    </section>
  );
}
