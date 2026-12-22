import Link from "next/link";

export default function Home() {
  return (
    <>
      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 lg:py-20">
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
