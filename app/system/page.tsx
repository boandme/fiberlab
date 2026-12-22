import type { Metadata } from "next";
import { SystemDesigner } from "@/components/SystemDesigner";

export const metadata: Metadata = { title: "Air cleaner · FiberLab" };

export default async function SystemPage({ searchParams }: { searchParams: Promise<{ layers?: string }> }) {
  const { layers } = await searchParams;
  let initial: { dfUm: number; alpha: number; Lmm: number }[] | undefined;
  try {
    const p = layers ? JSON.parse(layers) : undefined;
    if (Array.isArray(p) && p.length >= 1 && p.length <= 3 && p.every((l) => [l.dfUm, l.alpha, l.Lmm].every((x) => typeof x === "number"))) initial = p;
  } catch {
    initial = undefined;
  }
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-semibold tracking-tight">From material to clean air</h1>
      <p className="mt-2 max-w-3xl text-muted">
        Put the media in a DIY air cleaner. The fan&apos;s pressure–flow curve meets the filters&apos; resistance at one operating point, which sets the
        airflow, the speed through the media, the efficiency, and the clean air delivered to a room.
      </p>
      <div className="mt-6"><SystemDesigner initialLayers={initial} /></div>
    </div>
  );
}
