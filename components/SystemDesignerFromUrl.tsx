"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { SystemDesigner } from "./SystemDesigner";

type Layer = { dfUm: number; alpha: number; Lmm: number };

function parseLayers(value?: string): Layer[] | undefined {
  try {
    const p = value ? JSON.parse(value) : undefined;
    if (Array.isArray(p) && p.length >= 1 && p.length <= 3 && p.every((l) => [l.dfUm, l.alpha, l.Lmm].every((x) => typeof x === "number"))) return p;
  } catch {
    /* ignore a malformed link */
  }
  return undefined;
}

function Inner() {
  const value = useSearchParams().get("layers") ?? undefined;
  return <SystemDesigner initialLayers={parseLayers(value)} />;
}

/** SystemDesigner, starting from the ?layers= value in the URL when there is one. */
export function SystemDesignerFromUrl() {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <Inner />
    </Suspense>
  );
}
