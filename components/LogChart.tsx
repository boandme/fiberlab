"use client";
import { useWidth } from "./useWidth";

export interface LSeries {
  label: string;
  color: string;
  pts: { x: number; y: number }[];
  dashed?: boolean;
  width?: number;
}

/** x on a log axis (particle diameter, um); y linear or log. */
export function LogChart({
  series,
  yLog = false,
  yMin,
  yMax,
  yLabel,
  xLabel = "particle diameter (µm)",
  marker,
  title,
  yFmt = (v: number) => String(v),
}: {
  series: LSeries[];
  yLog?: boolean;
  yMin: number;
  yMax: number;
  yLabel: string;
  xLabel?: string;
  marker?: { x: number; label: string };
  title: string;
  yFmt?: (v: number) => string;
}) {
  const [ref, W] = useWidth<HTMLElement>();
  const H = W < 600 ? 260 : 330, M = { l: 60, r: 16, t: 16, b: 44 };
  const xs = series.flatMap((s) => s.pts.map((p) => p.x));
  const x0 = Math.log10(Math.min(...xs)), x1 = Math.log10(Math.max(...xs));
  const fy = (y: number) => (yLog ? Math.log10(Math.max(y, 10 ** (Math.log10(yMin) - 1))) : y);
  const y0 = fy(yMin), y1 = fy(yMax);
  const sx = (x: number) => M.l + ((Math.log10(x) - x0) / (x1 - x0)) * (W - M.l - M.r);
  const sy = (y: number) => H - M.b - ((Math.min(Math.max(fy(y), y0), y1) - y0) / (y1 - y0)) * (H - M.t - M.b);
  const xt: number[] = [];
  for (let e = Math.ceil(x0); e <= Math.floor(x1); e++) for (const m of [1, 3]) if (Math.log10(m * 10 ** e) <= x1 + 1e-9) xt.push(m * 10 ** e);
  const yt: number[] = [];
  if (yLog) for (let e = Math.ceil(y0); e <= Math.floor(y1); e++) yt.push(10 ** e);
  else for (let i = 0; i <= 5; i++) yt.push(yMin + ((yMax - yMin) * i) / 5);
  return (
    <figure ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={title}>
        {yt.map((y) => (
          <g key={y}>
            <line x1={M.l} x2={W - M.r} y1={sy(y)} y2={sy(y)} stroke="#e4e8e9" />
            <text x={M.l - 8} y={sy(y) + 4} textAnchor="end" fontSize="12" fill="#475156" fontFamily="var(--font-mono)">{yFmt(y)}</text>
          </g>
        ))}
        {xt.map((x) => (
          <g key={x}>
            <line x1={sx(x)} x2={sx(x)} y1={M.t} y2={H - M.b} stroke="#e4e8e9" />
            <text x={sx(x)} y={H - M.b + 18} textAnchor="middle" fontSize="12" fill="#475156" fontFamily="var(--font-mono)">{x >= 1 ? x : x.toPrecision(1)}</text>
          </g>
        ))}
        {marker && (
          <g>
            <line x1={sx(marker.x)} x2={sx(marker.x)} y1={M.t} y2={H - M.b} stroke="#9b4410" strokeDasharray="4 4" />
            <text x={sx(marker.x) + 6} y={M.t + 14} fontSize="12" fontWeight="600" fill="#7a340b">{marker.label}</text>
          </g>
        )}
        {series.map((s) => (
          <path key={s.label} d={s.pts.map((p, i) => `${i ? "L" : "M"}${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`).join("")} fill="none" stroke={s.color} strokeWidth={s.width ?? 2.2} strokeDasharray={s.dashed ? "6 4" : undefined} />
        ))}
        <text x={14} y={(H - M.b + M.t) / 2} transform={`rotate(-90 14 ${(H - M.b + M.t) / 2})`} textAnchor="middle" fontSize="12" fill="#475156">{yLabel}</text>
        <text x={(W + M.l) / 2} y={H - 6} textAnchor="middle" fontSize="12" fill="#475156">{xLabel}</text>
      </svg>
      <figcaption className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
        {series.map((s) => (
          <span key={s.label} className="flex items-center gap-1.5">
            <svg width="18" height="8" aria-hidden="true"><path d="M0 4h18" stroke={s.color} strokeWidth="2.5" strokeDasharray={s.dashed ? "5 3" : undefined} /></svg>
            {s.label}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
