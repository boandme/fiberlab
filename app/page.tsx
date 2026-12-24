import Link from "next/link";
import { BOX_FAN, CFM, RIGS, cadr, indoorRatio } from "@/lib/system";
import { MEDIA } from "@/lib/presets";

/** Live numbers from the same model the air-cleaner page uses (fine furnace media, illustrative box fan, 40 m³ room). */
function HeroCompare() {
  const layers = MEDIA.find((m) => m.key === "furnace-fine")!.layers;
  const rows = [RIGS.single, RIGS.cr].map((rig) => {
    const r = cadr(layers, rig, BOX_FAN);
    const pm1 = r.bands.find((b) => b.key === "pm1")!;
    return { name: rig.name, flow: r.q / CFM, clean: pm1.cadr / CFM, smoke: indoorRatio(pm1.cadr, 40).ratio };
  });
  const none = indoorRatio(0, 40).ratio;
  const max = Math.max(...rows.map((r) => r.clean));
  return (
    <figure className="card p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">Same box fan, same filter media</p>
      <div className="mt-4 space-y-5">
        {rows.map((r) => (
          <div key={r.name}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-medium">{r.name}</span>
              <span className="tabular text-muted">{Math.round(r.flow)} CFM through it</span>
            </div>
            <div className="mt-1.5 h-3 rounded-full bg-paper" aria-hidden="true">
              <div className="h-3 rounded-full bg-brand" style={{ width: `${(r.clean / max) * 100}%` }} />
            </div>
            <p className="mt-1 text-sm tabular">
              <strong>{Math.round(r.clean)} CFM</strong> of clean air (0.3–1 µm) · room smoke <strong>{Math.round(r.smoke * 100)}%</strong> of outdoors
            </p>
          </div>
        ))}
      </div>
      <figcaption className="mt-4 border-t border-line pt-3 text-xs text-muted">
        Four filters spread the same airflow over four times the media, so resistance falls and the fan moves more air. A 40 m³ room with
        no cleaner sits at {Math.round(none * 100)}% of outdoor smoke. Model values, uncharged media.
      </figcaption>
    </figure>
  );
}

export default function Home() {
  return (
    <>
      <section className="border-b border-line bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 lg:grid-cols-5 lg:py-20">
          <div className="lg:col-span-3">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand">Materials science for cleaner air</p>
          <h1 className="mt-3 max-w-4xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Design a filter material from the fibres up, and <span className="text-brand">see the clean air it delivers.</span>
          </h1>
          <p className="mt-5 max-w-3xl text-lg text-muted">
            A filter&apos;s performance is decided twice: once in the material (how fibres catch particles of each size, and how hard they resist
            airflow), and again in the device (where the fan&apos;s curve meets that resistance). FiberLab connects the two, from fibre diameter
            to a room&apos;s smoke level.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/media" className="btn btn-primary !px-5 !py-3 text-base">Design media</Link>
            <Link href="/system" className="btn btn-ghost !px-5 !py-3 text-base">Build an air cleaner</Link>
          </div>
          </div>
          <div className="lg:col-span-2">
            <HeroCompare />
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-5 md:grid-cols-3">
          <figure className="card p-5">
            <p className="text-4xl font-semibold text-brand tabular">111 CFM</p>
            <figcaption className="mt-2 text-sm text-muted">clean air delivery rate of the simplest DIY cleaner, one MERV 13 filter taped to a box fan, in simulated wildfire smoke.<span className="mt-1 block text-xs">Holder et al., Indoor Air 2022</span></figcaption>
          </figure>
          <figure className="card p-5">
            <p className="text-4xl font-semibold text-brand tabular">+261%</p>
            <figcaption className="mt-2 text-sm text-muted">more clean air from four filters in a Corsi–Rosenthal box. Lowering the pressure drop across the filters raised the clean air delivered.<span className="mt-1 block text-xs">Holder et al., Indoor Air 2022</span></figcaption>
          </figure>
          <figure className="card p-5">
            <p className="text-4xl font-semibold text-brand tabular">3.6×</p>
            <figcaption className="mt-2 text-sm text-muted">FiberLab&apos;s prediction for that same switch, from fibre physics and a fan operating point alone, with no fitting to the measurement.</figcaption>
          </figure>
        </div>
      </section>
      <section className="border-y border-line bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-3">
          {[
            ["Fibre-level physics", "Diffusion, interception, impaction and their interaction on each fibre, with slip correction and the Kuwabara flow field, for particles from 10 nm to 10 µm."],
            ["Material trade-offs", "See why a 300 nm nanofibre layer can beat thick coarse media on quality factor, and where the most penetrating particle size sits."],
            ["Device and room", "Solve the fan–filter operating point, get clean air delivery rate by particle size, and the indoor/outdoor smoke ratio for a room."],
          ].map(([t, d]) => (
            <div key={t}><h2 className="text-lg font-semibold">{t}</h2><p className="mt-2 text-muted">{d}</p></div>
          ))}
        </div>
      </section>
    </>
  );
}
