import Link from "next/link";
import { BOX_FAN, CFM, RIGS, cadr, indoorRatio } from "@/lib/system";
import { MEDIA } from "@/lib/presets";
import { epaSizing } from "@/lib/sizing";

const ROOM_M3 = 40;

/** Live numbers from the same model the air-cleaner page uses (fine furnace media, illustrative box fan, 40 m³ room). */
function model() {
  const layers = MEDIA.find((m) => m.key === "furnace-fine")!.layers;
  const rows = [RIGS.single, RIGS.cr].map((rig) => {
    const r = cadr(layers, rig, BOX_FAN);
    const pm1 = r.bands.find((b) => b.key === "pm1")!;
    return { name: rig.name, flow: r.q / CFM, clean: pm1.cadr / CFM, smoke: indoorRatio(pm1.cadr, ROOM_M3).ratio };
  });
  return { rows, none: indoorRatio(0, ROOM_M3).ratio };
}

function SmokeChart({ rows, none }: ReturnType<typeof model>) {
  const bars = [
    { name: "No air cleaner", note: "smoke leaks in, settles slowly", v: none, tone: "smoke" },
    { name: "One filter taped to a box fan", note: `${Math.round(rows[0].clean)} CFM of clean air`, v: rows[0].smoke, tone: "clean" },
    { name: "Four-filter cube (Corsi–Rosenthal box)", note: `${Math.round(rows[1].clean)} CFM of clean air`, v: rows[1].smoke, tone: "clean" },
  ];
  const sizing = epaSizing(rows[1].clean, ROOM_M3);
  return (
    <figure className="sheet p-4 sm:p-6">
      <figcaption>
        <h2 className="text-xl font-semibold">Smoke inside a {ROOM_M3} m³ bedroom, as a share of the smoke outdoors</h2>
        <p className="mt-1 text-sm text-muted">Same box fan, same MERV 13-type media, steady state. Lower is better.</p>
      </figcaption>
      <dl className="mt-6 space-y-6">
        {bars.map((b) => (
          <div key={b.name}>
            <dt className="flex flex-wrap items-baseline justify-between gap-x-4">
              <span className="font-medium">{b.name}</span>
              <span className="text-sm text-muted">{b.note}</span>
            </dt>
            <dd className="mt-2 flex items-center gap-3">
              <span className="relative block h-6 flex-1 border border-rule bg-bench" aria-hidden="true">
                <span className={`absolute inset-y-0 left-0 ${b.tone === "smoke" ? "bg-smoke" : "bg-clean"}`} style={{ width: `${b.v * 100}%` }} />
                {[25, 50, 75].map((t) => <span key={t} className="absolute inset-y-0 w-px bg-sheet/70" style={{ left: `${t}%` }} />)}
              </span>
              <span className="cond fig w-16 text-right text-3xl font-bold">{Math.round(b.v * 100)}%</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 border-t border-rule pt-4 text-sm">
        <strong>What it means:</strong> the cube cuts indoor smoke from {Math.round(none * 100)}% to {Math.round(rows[1].smoke * 100)}% of outdoor levels. By the
        EPA sizing chart it covers a room up to about <span className="fig">{Math.round(sizing.maxFt2 / 10) * 10}</span> ft². Model values for uncharged media, so
        real filters do somewhat better.
      </p>
    </figure>
  );
}

export default function Home() {
  const m = model();
  const ratio = m.rows[1].clean / m.rows[0].clean;
  return (
    <>
      <section className="border-b border-rule bg-sheet">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-12 lg:gap-12 lg:py-16">
          <div className="lg:col-span-5">
            <h1 className="text-4xl font-bold leading-[1.05] sm:text-5xl">Will your box-fan air cleaner keep the smoke out of this room?</h1>
            <p className="mt-4 text-lg text-muted">
              For people building a DIY air cleaner for wildfire smoke, and for students of filter materials. FiberLab works out the clean air a
              design delivers from the fibres in the filter, the fan&apos;s curve and the size of your room.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/system" className="btn btn-primary text-base">Check a design for your room</Link>
              <Link href="/media" className="link font-medium">Or design the filter material</Link>
            </div>
          </div>
          <div className="lg:col-span-7"><SmokeChart {...m} /></div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-6 lg:grid-cols-12">
          <h2 className="text-2xl font-semibold lg:col-span-4">Checked against a chamber test</h2>
          <div className="lg:col-span-8">
            <table className="sheet w-full text-left text-sm sm:text-base">
              <caption className="sr-only">Measured and modelled clean air delivery</caption>
              <thead className="border-b-2 border-ink">
                <tr><th scope="col" className="px-4 py-3 font-semibold">Quantity</th><th scope="col" className="px-4 py-3 text-right font-semibold">Measured</th><th scope="col" className="px-4 py-3 text-right font-semibold">FiberLab</th></tr>
              </thead>
              <tbody className="fig">
                <tr className="border-b border-rule">
                  <th scope="row" className="px-4 py-3 font-sans font-normal">Clean air, one MERV 13 filter on a box fan</th>
                  <td className="px-4 py-3 text-right">111 CFM</td>
                  <td className="px-4 py-3 text-right">{Math.round(m.rows[0].clean)} CFM</td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-sans font-normal">Gain from going to a four-filter cube</th>
                  <td className="px-4 py-3 text-right">3.6×</td>
                  <td className="px-4 py-3 text-right">{ratio.toFixed(1)}×</td>
                </tr>
              </tbody>
            </table>
            <p className="mt-3 text-sm text-muted">
              Measured: Holder et al., <i>Indoor Air</i> 2022, simulated wildfire smoke in a test chamber (+261% for the cube). The model predicts the gain from
              fibre physics and the fan operating point alone, with no fitting. Its absolute clean air is low because it leaves out the electrostatic charge
              real furnace filters carry, so read ratios between designs with more confidence than single numbers.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-rule bg-sheet">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-12 lg:grid-cols-12">
          <h2 className="text-2xl font-semibold lg:col-span-4">How a filter&apos;s fibres decide a room&apos;s air</h2>
          <ol className="grid gap-px border border-rule bg-rule sm:grid-cols-2 lg:col-span-8 lg:grid-cols-4">
            {[
              ["Fibre", "Diffusion catches the smallest particles, interception and impaction the largest. Between them sits the size that gets through most."],
              ["Media", "Fibre diameter, packing and thickness set capture at every size from 10 nm to 10 µm, and the resistance to airflow."],
              ["Fan", "The fan's pressure curve meets the filters' resistance at one point, which sets the airflow. More media area moves more air."],
              ["Room", "Clean air delivered, against smoke leaking in, gives the indoor level and the room size the design covers."],
            ].map(([t, d]) => (
              <li key={t} className="bg-sheet p-4">
                <h3 className="text-lg font-semibold">{t}</h3>
                <p className="mt-1 text-sm text-muted">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
