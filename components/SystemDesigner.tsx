"use client";
import { useWidth } from "./useWidth";
import { apiFetch } from "@/lib/api-client";
import { useEffect, useState } from "react";
import { NumberField } from "./NumberField";
import { MEDIA } from "@/lib/presets";
import { aqiToPm25, pm25ToAqi } from "@/lib/aqi";
import { epaSizing } from "@/lib/sizing";
import { settleMinutes } from "@/lib/system";
import { DEFAULT_DESIGN, toQuery, type SharedDesign } from "@/lib/share";
import { buildParts, convertCeiling, presetLabel, ROOM_PRESETS, toArea, toVolumeM3, type Unit } from "@/lib/room";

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
  const [ref, W] = useWidth<HTMLElement>();
  const H = W < 600 ? 260 : 300, M = { l: 56, r: 16, t: 16, b: 44 };
  const xMax = Math.max(...r.curve.map((c) => c.cfm));
  const yMax = Math.max(...r.curve.map((c) => c.fan)) * 1.15;
  const sx = (x: number) => M.l + (x / xMax) * (W - M.l - M.r);
  const sy = (y: number) => H - M.b - (Math.min(y, yMax) / yMax) * (H - M.t - M.b);
  const path = (k: "fan" | "filter") => r.curve.map((c, i) => `${i ? "L" : "M"}${sx(c.cfm).toFixed(1)} ${sy(c[k]).toFixed(1)}`).join("");
  const xt = [0, 500, 1000, 1500, 2000, 2500, 3000].filter((x) => x <= xMax);
  const yt = Array.from({ length: 5 }, (_, i) => Math.round((yMax * i) / 4));
  return (
    <figure ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Fan curve and filter resistance; the operating point is where they cross">
        {yt.map((y) => <g key={y}><line x1={M.l} x2={W - M.r} y1={sy(y)} y2={sy(y)} stroke="#e4e8e9" /><text x={M.l - 8} y={sy(y) + 4} textAnchor="end" fontSize="12" fill="#475156" fontFamily="var(--font-mono)">{y}</text></g>)}
        {xt.map((x) => <g key={x}><line x1={sx(x)} x2={sx(x)} y1={M.t} y2={H - M.b} stroke="#e4e8e9" /><text x={sx(x)} y={H - M.b + 18} textAnchor="middle" fontSize="12" fill="#475156" fontFamily="var(--font-mono)">{x}</text></g>)}
        <path d={path("fan")} fill="none" stroke="#172126" strokeWidth="2.4" />
        <path d={path("filter")} fill="none" stroke="#0a5c6b" strokeWidth="2.4" />
        <line x1={sx(r.flowCfm)} x2={sx(r.flowCfm)} y1={sy(r.pressureDrop)} y2={H - M.b} stroke="#9b4410" strokeDasharray="3 3" />
        <circle cx={sx(r.flowCfm)} cy={sy(r.pressureDrop)} r="7" fill="#fff" stroke="#9b4410" strokeWidth="3" />
        <text x={sx(r.flowCfm) + 10} y={sy(r.pressureDrop) - 10} fontSize="13" fontWeight="600" fill="#9b4410">{Math.round(r.flowCfm)} CFM at {r.pressureDrop.toFixed(1)} Pa</text>
        <text x={14} y={(H - M.b + M.t) / 2} transform={`rotate(-90 14 ${(H - M.b + M.t) / 2})`} textAnchor="middle" fontSize="12" fill="#475156">pressure (Pa)</text>
        <text x={(W + M.l) / 2} y={H - 6} textAnchor="middle" fontSize="12" fill="#475156">airflow (CFM)</text>
      </svg>
      <figcaption className="mt-1 flex flex-wrap gap-x-5 text-sm text-muted">
        <span className="flex items-center gap-1.5"><svg width="18" height="8" aria-hidden="true"><path d="M0 4h18" stroke="#172126" strokeWidth="2.5" /></svg>fan curve</span>
        <span className="flex items-center gap-1.5"><svg width="18" height="8" aria-hidden="true"><path d="M0 4h18" stroke="#0a5c6b" strokeWidth="2.5" /></svg>filter resistance</span>
        <span className="flex items-center gap-1.5"><svg width="10" height="10" aria-hidden="true"><circle cx="5" cy="5" r="3.5" fill="#fff" stroke="#9b4410" strokeWidth="2" /></svg>operating point</span>
      </figcaption>
    </figure>
  );
}

export function SystemDesigner({ initialLayers, initial = DEFAULT_DESIGN }: { initialLayers?: UiLayer[]; initial?: SharedDesign }) {
  const [layers, setLayers] = useState<UiLayer[]>(initialLayers ?? toUi(initial.media));
  const [mediaKey, setMediaKey] = useState(initialLayers ? "custom" : initial.media);
  const [filters, setFilters] = useState(initial.filters);
  const [pleat, setPleat] = useState(initial.pleat);
  const [p0, setP0] = useState(initial.p0);
  const [qMax, setQMax] = useState(initial.qMax);
  const [room, setRoom] = useState(initial.room);
  const [unit, setUnit] = useState<Unit>(initial.unit);
  const [ceiling, setCeiling] = useState(initial.ceiling);
  const [inf, setInf] = useState(initial.inf);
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

  const slider = (id: string, label: string, v: number, set: (n: number) => void, min: number, max: number, step: number, unitLabel: string, hint?: string) => (
    <div>
      <label className="label flex justify-between gap-2" htmlFor={id}><span>{label}</span><span className="fig font-medium">{v} {unitLabel}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(Number(e.target.value))} className="w-full" />
      {hint && <p className="text-sm text-muted">{hint}</p>}
    </div>
  );
  const area = Math.round(toArea(room, ceiling, unit));
  const setArea = (a: number) => { if (a > 0) setRoom(+toVolumeM3(a, ceiling, unit).toFixed(2)); };
  const setCeil = (h: number) => { if (h > 0) { setRoom(+toVolumeM3(area, h, unit).toFixed(2)); setCeiling(h); } };
  const switchUnit = (u: Unit) => { if (u !== unit) { setCeiling(+convertCeiling(ceiling, unit, u).toFixed(u === "m" ? 2 : 1)); setUnit(u); } };
  const preset = (p: (typeof ROOM_PRESETS)[number]) => {
    setRoom(+toVolumeM3(p.areaFt2, p.ceilingFt, "ft").toFixed(2));
    setCeiling(unit === "ft" ? p.ceilingFt : +convertCeiling(p.ceilingFt, "ft", "m").toFixed(2));
  };
  const pm1 = res?.bands[1];
  const pm1one = one?.bands[1];
  const design = filters === 4 ? "The four-filter cube" : "One filter on a box fan";

  return (
    <div className="grid gap-6 pb-16 lg:grid-cols-12 lg:pb-0">
      <aside className="no-print space-y-4 lg:col-span-4 xl:col-span-3">
        <fieldset className="sheet space-y-3 p-4">
          <legend className="cond -ml-1 px-1 text-lg font-semibold">Your room</legend>
          <div className="flex flex-wrap gap-2">
            {ROOM_PRESETS.map((p) => <button key={p.key} type="button" className="btn btn-ghost !min-h-10 !px-3 text-sm" onClick={() => preset(p)}>{presetLabel(p, unit)}</button>)}
          </div>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className="label" htmlFor="area">Floor area ({unit === "ft" ? "ft²" : "m²"})</label>
              <NumberField id="area" min={1} value={area} onCommit={setArea} />
            </div>
            <div className="w-24">
              <label className="label" htmlFor="ceil">Ceiling ({unit})</label>
              <NumberField id="ceil" min={1} step={unit === "ft" ? 0.5 : 0.1} value={ceiling} onCommit={setCeil} />
            </div>
          </div>
          <div role="group" aria-label="Units" className="flex gap-2 text-sm">
            {(["ft", "m"] as Unit[]).map((u) => (
              <button key={u} type="button" aria-pressed={unit === u} className="btn btn-ghost !min-h-9 !px-3" onClick={() => switchUnit(u)}>{u === "ft" ? "Feet" : "Metres"}</button>
            ))}
            <span className="fig self-center text-muted">= {room.toFixed(0)} m³</span>
          </div>
          {slider("inf", "Outdoor air leaking in", inf, setInf, 0.1, 2, 0.1, "per hour", "0.5 is a typical closed-up house; drafty homes are higher.")}
        </fieldset>

        <fieldset className="sheet space-y-3 p-4">
          <legend className="cond -ml-1 px-1 text-lg font-semibold">The build</legend>
          <div role="group" aria-label="Design" className="grid grid-cols-2 gap-2">
            {[[1, "1 filter on a fan"], [4, "4-filter cube"]].map(([n, l]) => (
              <button key={n} type="button" className="btn btn-ghost text-sm" aria-pressed={filters === n} onClick={() => setFilters(n as number)}>{l}</button>
            ))}
          </div>
          <p className="text-sm text-muted">20 × 20 inch filters. The cube is the Corsi–Rosenthal box: four filters as walls, the fan on top.</p>
          <div>
            <label className="label" htmlFor="media">Filter media</label>
            <select id="media" className="field" value={mediaKey} onChange={(e) => { setMediaKey(e.target.value); if (e.target.value !== "custom") setLayers(toUi(e.target.value)); }}>
              {initialLayers && <option value="custom">From the media designer</option>}
              {MEDIA.map((m) => <option key={m.key} value={m.key}>{m.name}</option>)}
            </select>
            <p className="mt-1 text-sm text-muted">{mediaKey === "custom" ? "The layers you set on the filter media page." : MEDIA.find((m) => m.key === mediaKey)?.description}</p>
          </div>
          {slider("pleat", "Pleat factor", pleat, setPleat, 1, 12, 0.5, "×", "Folded media area over face area. About 5 for a 1-inch pleated filter.")}
        </fieldset>

        <details className="sheet p-4" open={initial.p0 !== DEFAULT_DESIGN.p0 || initial.qMax !== DEFAULT_DESIGN.qMax}>
          <summary className="cond cursor-pointer text-lg font-semibold">Fan curve</summary>
          <div className="mt-3 space-y-3">
            {slider("p0", "Shut-off pressure", p0, setP0, 10, 150, 5, "Pa")}
            {slider("qmax", "Free-air flow", qMax, setQMax, 500, 3000, 100, "CFM")}
            <p className="text-sm text-muted">Illustrative values for a 20-inch box fan on high. Use your fan&apos;s data if you have it.</p>
          </div>
        </details>
      </aside>

      <div className="space-y-6 lg:col-span-8 xl:col-span-9">
        {res && pm1 && (
          <>
            <SizeCheck cadrCfm={pm1.cadrCfm} room={room} design={design} smoke={res.room[1].ratio} none={res.noCleaner} filters={filters} settle={settleMinutes(res.room[1].cleanAch, inf)} />
            <SmokeToday smoke={res.room[1].ratio} none={res.noCleaner} filters={filters} settle={settleMinutes(res.room[1].cleanAch, inf)} />
            <dl className="sheet grid divide-y divide-rule sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="p-4">
                <dt className="text-sm font-medium text-muted">Airflow through the filters</dt>
                <dd className="cond fig mt-1 text-4xl font-bold">{Math.round(res.flowCfm)} <span className="text-base font-normal">CFM</span></dd>
                <dd className="fig text-sm text-muted">{res.mediaVelocityCm.toFixed(1)} cm/s through {res.mediaAreaM2.toFixed(1)} m² of media</dd>
              </div>
              <div className="p-4">
                <dt className="text-sm font-medium text-muted">Clean air, 0.3–1 µm smoke</dt>
                <dd className="cond fig mt-1 text-4xl font-bold text-clean">{Math.round(pm1.cadrCfm)} <span className="text-base font-normal">CFM</span></dd>
                <dd className="fig text-sm text-muted">{(pm1.efficiency * 100).toFixed(0)}% caught in one pass</dd>
              </div>
              <div className="p-4">
                <dt className="text-sm font-medium text-muted">Indoor smoke, steady state</dt>
                <dd className="cond fig mt-1 text-4xl font-bold text-smoke">{Math.round(res.room[1].ratio * 100)}% <span className="text-base font-normal text-ink">of outdoors</span></dd>
                <dd className="fig text-sm text-muted">vs {Math.round(res.noCleaner * 100)}% with no cleaner · {res.room[1].cleanAch.toFixed(1)} clean air changes/h</dd>
              </div>
            </dl>
            <section className="sheet p-4 sm:p-6" aria-labelledby="fan-h">
              <h2 id="fan-h" className="text-xl font-semibold">Where the fan meets the filter</h2>
              <p className="mt-1 text-muted">More media area means less resistance at the same flow, so the operating point slides right. This is why multi-filter boxes move so much more air.</p>
              <FanChart r={res} />
            </section>
            <div className="grid gap-6 xl:grid-cols-2">
              <section className="sheet" aria-labelledby="cadr-h">
                <h2 id="cadr-h" className="border-b border-rule px-4 py-3 text-xl font-semibold sm:px-6">Clean air by particle size</h2>
                <table className="fig w-full text-sm sm:text-base">
                  <caption className="sr-only">Clean air delivery rate by size band for this design and for a single filter</caption>
                  <thead className="border-b-2 border-ink text-left font-sans">
                    <tr><th scope="col" className="px-4 py-2 font-semibold sm:px-6">Particle size</th><th scope="col" className="px-3 py-2 text-right font-semibold">This design</th><th scope="col" className="px-4 py-2 text-right font-semibold sm:px-6">1 filter on a fan</th></tr>
                  </thead>
                  <tbody>
                    {res.bands.map((b, i) => (
                      <tr key={b.label} className="border-t border-rule">
                        <th scope="row" className="px-4 py-2 text-left font-medium sm:px-6">{b.label}</th>
                        <td className="px-3 py-2 text-right font-semibold">{Math.round(b.cadrCfm)} CFM</td>
                        <td className="px-4 py-2 text-right text-muted sm:px-6">{one ? Math.round(one.bands[i].cadrCfm) : "n/a"} CFM</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
              <section className="sheet space-y-2 p-4 sm:p-6" aria-labelledby="val-h">
                <h2 id="val-h" className="text-xl font-semibold">Check against measurements</h2>
                {pm1one && (
                  <p>
                    The model gives the {filters === 4 ? "four-filter cube" : "current design"}{" "}
                    <strong className="fig">{(pm1.cadrCfm / pm1one.cadrCfm).toFixed(1)}×</strong> the clean air of one filter on the same fan.
                    Holder et al. (<i>Indoor Air</i> 2022) measured <strong className="fig">3.6×</strong> (+261%) for a Corsi–Rosenthal box over a single MERV 13 filter.
                  </p>
                )}
                <p className="text-muted">
                  Their single-filter rig measured 111 CFM. This model gives {pm1one ? Math.round(pm1one.cadrCfm) : "n/a"} CFM because it only counts mechanical
                  capture. Real furnace filters carry electrostatic charge that boosts capture of sub-micron particles. Ratios between designs are more
                  reliable than absolute numbers.
                </p>
              </section>
            </div>
            <a href="#size-h" className="no-print fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t-2 border-ink bg-sheet px-4 py-3 text-sm lg:hidden">
              <span><strong className={epaSizing(pm1.cadrCfm, room).ok ? "text-clean" : "text-smoke"}>{epaSizing(pm1.cadrCfm, room).ok ? "Big enough" : "Too small"}</strong>{" "}
                <span className="fig">· {Math.round(pm1.cadrCfm)} CFM · smoke {Math.round(res.room[1].ratio * 100)}% of outdoors</span></span>
              <span className="link font-semibold">See result</span>
            </a>
            <ShareLink query={toQuery({ room, unit, ceiling, filters, pleat, p0, qMax, inf, media: mediaKey === "custom" ? DEFAULT_DESIGN.media : mediaKey }) + (mediaKey === "custom" ? `&layers=${encodeURIComponent(JSON.stringify(layers))}` : "")} />
            <BuildSheet filters={filters} cadrCfm={pm1.cadrCfm} flowCfm={res.flowCfm} room={room} area={area} unit={unit} ceiling={ceiling} smoke={res.room[1].ratio} settle={settleMinutes(res.room[1].cleanAch, inf)} />
          </>
        )}
      </div>
    </div>
  );
}

/** Side view of the build: where air goes in and out. */
function BuildDiagram({ filters }: { filters: number }) {
  const arrow = (x1: number, y1: number, x2: number, y2: number, c: string) => {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 9;
    return (
      <g stroke={c} fill={c} strokeWidth="3">
        <line x1={x1} y1={y1} x2={x2 - Math.cos(a) * h} y2={y2 - Math.sin(a) * h} />
        <path d={`M${x2} ${y2} L${x2 - h * Math.cos(a - 0.5)} ${y2 - h * Math.sin(a - 0.5)} L${x2 - h * Math.cos(a + 0.5)} ${y2 - h * Math.sin(a + 0.5)} Z`} stroke="none" />
      </g>
    );
  };
  const pleats = (x: number, y: number, w: number, h: number, vertical: boolean) => {
    const n = 8, d: string[] = [];
    for (let i = 0; i <= n; i++) d.push(vertical ? `${i ? "L" : "M"}${x + (i % 2 ? w : 0)} ${y + (h * i) / n}` : `${i ? "L" : "M"}${x + (w * i) / n} ${y + (i % 2 ? h : 0)}`);
    return <path d={d.join("")} fill="none" stroke="#1b2124" strokeWidth="1.5" />;
  };
  return filters > 1 ? (
    <svg viewBox="0 0 260 200" className="h-auto w-full max-w-xs" role="img" aria-label="Side view of the cube: smoky room air goes in through the filter walls, clean air comes out of the fan on top">
      <rect x="70" y="70" width="120" height="110" fill="#fff" stroke="#1b2124" strokeWidth="2.5" />
      {pleats(74, 74, 14, 102, true)}
      {pleats(172, 74, 14, 102, true)}
      <rect x="64" y="46" width="132" height="24" fill="#e4e8e9" stroke="#1b2124" strokeWidth="2.5" />
      <text x="130" y="62" textAnchor="middle" fontSize="12" fill="#1b2124">box fan, blowing up</text>
      {arrow(20, 125, 66, 125, "#9b4410")}
      {arrow(240, 125, 194, 125, "#9b4410")}
      {arrow(130, 42, 130, 6, "#0a5c6b")}
      <text x="6" y="110" fontSize="12" fill="#9b4410">room air in</text>
      <text x="196" y="110" fontSize="12" fill="#9b4410">room air in</text>
      <text x="138" y="22" fontSize="12" fill="#0a5c6b">clean air out</text>
      <text x="130" y="195" textAnchor="middle" fontSize="12" fill="#475156">cardboard base</text>
    </svg>
  ) : (
    <svg viewBox="0 0 260 150" className="h-auto w-full max-w-xs" role="img" aria-label="Side view: room air goes in through the filter on the back of the fan, clean air comes out of the front">
      <rect x="96" y="20" width="16" height="110" fill="#fff" stroke="#1b2124" strokeWidth="2.5" />
      {pleats(98, 22, 12, 106, true)}
      <rect x="112" y="20" width="44" height="110" fill="#e4e8e9" stroke="#1b2124" strokeWidth="2.5" />
      <text x="134" y="145" textAnchor="middle" fontSize="12" fill="#1b2124">box fan</text>
      {arrow(30, 75, 92, 75, "#9b4410")}
      {arrow(162, 75, 236, 75, "#0a5c6b")}
      <text x="22" y="62" fontSize="12" fill="#9b4410">room air in</text>
      <text x="166" y="62" fontSize="12" fill="#0a5c6b">clean air out</text>
    </svg>
  );
}

function ShareLink({ query }: { query: string }) {
  const [state, setState] = useState<"idle" | "copied" | "show">("idle");
  const url = typeof window === "undefined" ? "" : `${window.location.origin}${window.location.pathname}?${query}`;
  return (
    <div className="no-print flex flex-wrap items-center gap-3">
      <button
        type="button"
        className="btn btn-ghost"
        onClick={() => navigator.clipboard?.writeText(url).then(() => setState("copied"), () => setState("show")) ?? setState("show")}
      >
        Copy a link to this design
      </button>
      <span role="status" className="text-sm text-muted">{state === "copied" ? "Link copied. Anyone who opens it sees this room and build." : ""}</span>
      {state === "show" && <input readOnly aria-label="Link to this design" className="field max-w-xl" value={url} onFocus={(e) => e.target.select()} />}
    </div>
  );
}

function BuildSheet(p: { filters: number; cadrCfm: number; flowCfm: number; room: number; area: number; unit: Unit; ceiling: number; smoke: number; settle: number }) {
  const z = epaSizing(p.cadrCfm, p.room);
  return (
    <section id="build" className="sheet p-4 sm:p-6" aria-labelledby="build-h">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="build-h" className="text-xl font-semibold">Build sheet<span className="print-only text-base font-normal"> for a DIY air cleaner, from FiberLab</span></h2>
        <button
          type="button"
          className="btn btn-ghost no-print"
          onClick={() => {
            document.body.classList.add("print-build");
            window.addEventListener("afterprint", () => document.body.classList.remove("print-build"), { once: true });
            window.print();
          }}
        >
          Print the build sheet
        </button>
      </div>
      <div className="mt-3 grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="font-semibold">Parts</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5">{buildParts(p.filters).map((x) => <li key={x}>{x}</li>)}</ul>
          <div className="mt-3"><BuildDiagram filters={p.filters} /></div>
          {p.filters > 1 && <p className="mt-2 text-sm text-muted">Tape the four filters into a cube with their airflow arrows pointing in, tape the base on, and set the fan on top blowing up and out.</p>}
          {p.filters === 1 && <p className="mt-2 text-sm text-muted">Tape the filter to the intake side of the fan, airflow arrow pointing toward the fan.</p>}
        </div>
        <div>
          <h3 className="font-semibold">What to expect</h3>
          <table className="fig mt-1 w-full text-sm">
            <tbody>
              <tr className="border-b border-rule"><th scope="row" className="py-1.5 pr-3 text-left font-sans font-normal">Room</th><td className="py-1.5 text-right">{p.area} {p.unit === "ft" ? "ft²" : "m²"}, {p.ceiling} {p.unit} ceiling</td></tr>
              <tr className="border-b border-rule"><th scope="row" className="py-1.5 pr-3 text-left font-sans font-normal">Air moved</th><td className="py-1.5 text-right">{Math.round(p.flowCfm)} CFM</td></tr>
              <tr className="border-b border-rule"><th scope="row" className="py-1.5 pr-3 text-left font-sans font-normal">Clean air, smoke-size particles</th><td className="py-1.5 text-right">{Math.round(p.cadrCfm)} CFM</td></tr>
              <tr className="border-b border-rule"><th scope="row" className="py-1.5 pr-3 text-left font-sans font-normal">Covers by EPA chart</th><td className="py-1.5 text-right">up to {Math.round(z.maxFt2 / 10) * 10} ft²</td></tr>
              <tr className="border-b border-rule"><th scope="row" className="py-1.5 pr-3 text-left font-sans font-normal">Time to clear the room (90%)</th><td className="py-1.5 text-right">about {Math.max(1, Math.round(p.settle))} min</td></tr>
              <tr><th scope="row" className="py-1.5 pr-3 text-left font-sans font-normal">Indoor smoke, doors closed</th><td className="py-1.5 text-right">{Math.round(p.smoke * 100)}% of outdoors</td></tr>
            </tbody>
          </table>
        </div>
      </div>
      <p className="mt-4 border-t border-rule pt-3 text-sm text-muted">
        Model values for uncharged media; real MERV 13 filters usually do better. Keep the fan&apos;s motor vents clear, don&apos;t leave a DIY cleaner running
        unattended, and follow local air quality guidance. From FiberLab, boandme.github.io/fiberlab.
      </p>
    </section>
  );
}

function SizeCheck({ cadrCfm, room, design, smoke, none, filters, settle }: { cadrCfm: number; room: number; design: string; smoke: number; none: number; filters: number; settle: number }) {
  const z = epaSizing(cadrCfm, room);
  return (
    <section aria-labelledby="size-h" aria-live="polite" className={`border-2 p-4 sm:p-6 ${z.ok ? "border-clean bg-clean-tint" : "border-smoke bg-smoke-tint"}`}>
      <h2 id="size-h" className="text-2xl font-bold sm:text-3xl">
        {z.ok ? `${design} is big enough for this room.` : `${design} is too small for this room.`}
      </h2>
      <p className="mt-2 text-base sm:text-lg">
        A {Math.round(room)} m³ room is about <span className="fig">{Math.round(z.equivFt2)}</span> ft² under an 8-foot ceiling, which needs at least{" "}
        <strong className="fig">{Math.round(z.neededCfm)} CFM</strong> of clean air by the EPA sizing chart. This design gives{" "}
        <strong className="fig">{Math.round(cadrCfm)} CFM</strong> for smoke-size particles (0.3–1 µm), enough for a room up to about{" "}
        <strong className="fig">{Math.round(z.maxFt2 / 10) * 10} ft²</strong>, and brings indoor smoke from {Math.round(none * 100)}% to{" "}
        <strong className="fig">{Math.round(smoke * 100)}%</strong> of outdoors. Switched on in a closed room, it gets nine-tenths of the way there in about{" "}
        <strong className="fig">{Math.max(1, Math.round(settle))} minutes</strong>.
      </p>
      <p className="mt-2 font-medium">
        {z.ok
          ? "Next: print the build sheet below, run it on high with windows and doors closed."
          : filters === 1
            ? "Next: switch to the four-filter cube, use it in a smaller room, or run two cleaners."
            : "Next: use deeper pleated filters, a stronger fan, a smaller room, or a second cleaner."}
      </p>
      <p className="mt-2 text-sm text-muted">
        Chart: 0.65 CFM per ft² (US EPA, Guide to Air Cleaners in the Home, 2nd ed.). This model leaves out the electrostatic charge of real
        furnace filters, so its clean air figure is on the low side.
      </p>
    </section>
  );
}

/** Today's outdoor AQI in, this room's AQI out: the same mass balance, in the number people check on a smoky day. */
function SmokeToday({ smoke, none, filters, settle }: { smoke: number; none: number; filters: number; settle: number }) {
  const [aqi, setAqi] = useState(200);
  const out = aqiToPm25(aqi);
  const rows = [
    { label: "Outdoors", pm: out },
    { label: "This room, no cleaner", pm: out * none },
    { label: "This room, with this design", pm: out * smoke },
  ].map((r) => ({ ...r, ...pm25ToAqi(r.pm) }));
  const room = rows[2];
  return (
    <section className="sheet p-4 sm:p-6" aria-labelledby="today-h">
      <h2 id="today-h" className="text-xl font-semibold">What you would breathe today</h2>
      <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-3">
        <div className="w-40">
          <label className="label" htmlFor="aqi">Outdoor AQI now</label>
          <NumberField id="aqi" min={1} max={1000} value={aqi} onCommit={(n) => setAqi(Math.min(1000, n))} />
        </div>
        <p className="min-w-56 flex-1 text-sm text-muted">
          200 is an example. Look up your area at <a className="link" href="https://fire.airnow.gov/">fire.airnow.gov</a> and type its PM2.5 reading here.
        </p>
      </div>
      <p className="mt-4 text-lg" aria-live="polite">
        {room.aqi <= 100 ? (
          <>Run this design and the room settles near <strong className="fig">AQI {room.aqi}</strong> ({room.name.toLowerCase()}) in about {Math.max(1, Math.round(settle))} minutes.</>
        ) : (
          <>Even with this design the room stays near <strong className="fig text-smoke">AQI {room.aqi}</strong> ({room.name.toLowerCase()}).{" "}
            {filters === 1 ? "Switch to the four-filter cube or a smaller room." : "Use a smaller room or a second cleaner, or go somewhere with cleaner air."}</>
        )}
      </p>
      <table className="fig mt-3 w-full text-sm sm:text-base">
        <caption className="sr-only">Air quality outdoors and in this room, with and without the cleaner</caption>
        <thead className="border-b-2 border-ink text-left font-sans">
          <tr><th scope="col" className="py-2 pr-3 font-semibold">Where</th><th scope="col" className="px-3 py-2 text-right font-semibold">PM2.5</th><th scope="col" className="py-2 pl-3 text-right font-semibold">AQI</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-t border-rule align-top">
              <th scope="row" className="py-2 pr-3 text-left font-sans font-medium">{r.label}</th>
              <td className="whitespace-nowrap px-3 py-2 text-right">{r.pm < 10 ? r.pm.toFixed(1) : Math.round(r.pm)} µg/m³</td>
              <td className="py-2 pl-3 text-right"><strong>{r.aqi}</strong> <span className="block font-sans text-sm text-muted">{r.name}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-sm text-muted">
        Counts outdoor smoke only, treated as 0.3–1 µm particles, with windows and doors closed. Cooking, candles and smoking indoors add to it. The
        AQI is defined for a 24-hour average, so read an hourly value as a guide. An inexpensive PM2.5 monitor will tell you what the room really reaches.
      </p>
    </section>
  );
}
