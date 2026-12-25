import type { Metadata } from "next";

export const metadata: Metadata = { title: "Method · FiberLab" };
function Eq({ children }: { children: React.ReactNode }) {
  return <p className="my-3 overflow-x-auto border border-rule bg-sheet px-4 py-3 font-mono text-sm">{children}</p>;
}

export default function Method() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 leading-relaxed">
      <h1 className="text-3xl font-bold sm:text-4xl">The physics in FiberLab</h1>
      <p className="mt-2 text-lg text-muted">Every number on the site comes from these equations and the sources listed at the end. Nothing is fitted to the measurements it is checked against.</p>
      <h2 className="mt-12 border-t border-rule pt-4 text-2xl font-semibold">1. Particle properties</h2>
      <Eq>C_c = 1 + Kn [1.207 + 0.44 exp(−0.78/Kn)],  Kn = 2λ/d_p   ·   D = k_B T C_c / (3π μ d_p)</Eq>
      <p>Air at 20°C: μ = 1.81×10⁻⁵ Pa·s, λ = 66 nm. (Slip correction and Stokes–Einstein diffusion as given by Bulejko, Nanomaterials 2018.)</p>
      <h2 className="mt-12 border-t border-rule pt-4 text-2xl font-semibold">2. Single-fibre efficiency</h2>
      <p className="mt-2">With solidity α, fibre diameter d_f and face velocity U, the Kuwabara factor and dimensionless groups are:</p>
      <Eq>Ku = −ln(α)/2 − 3/4 + α − α²/4   ·   Pe = d_f U / D   ·   R = d_p / d_f   ·   Stk = ρ_p d_p² C_c U / (18 μ d_f)</Eq>
      <Eq>E_D = 2.9 Ku^(−1/3) Pe^(−2/3) + 0.62 Pe^(−1)   ·   E_R = (1−α)/Ku · R²/(1+R)   ·   E_DR = 1.24 R^(2/3) / (Ku Pe)^(1/2)</Eq>
      <Eq>E_I = Stk·J / (2 Ku²),  J = (29.6 − 28 α^0.62) R² − 27.5 R^2.8 for R &lt; 0.4, otherwise 2</Eq>
      <p>
        These are the classical correlations of Brown, Lee and Ramamurthi, Yeh and Liu, and Hinds, as compiled by Przekop (2017). Deterministic
        (interception + impaction, capped at R + 1) and stochastic (diffusion + interaction) capture are combined as independent events:
        E = 1 − (1 − E_det)(1 − E_diff).
      </p>
      <h2 className="mt-12 border-t border-rule pt-4 text-2xl font-semibold">3. Media penetration and pressure drop</h2>
      <Eq>P = exp(−4 α E L / (π d_f (1 − α)))   ·   Δp = 16 μ α U L / (Ku d_f²)</Eq>
      <p>
        Penetration follows the filter coefficient in Przekop (2017). Pressure drop comes from the drag on fibres in the Kuwabara cell model; it
        ignores slip on nanofibres, so it overestimates Δp for very fine fibres (Lee et al., Sci Rep 2023). Layers combine in series: penetrations
        multiply and pressure drops add. Quality factor q = −ln P / Δp, evaluated at the most penetrating size.
      </p>
      <h2 className="mt-12 border-t border-rule pt-4 text-2xl font-semibold">4. Device and room</h2>
      <Eq>fan: Δp = p₀ (1 − (Q/Q_max)²)   ·   filters: Δp = k Q,  k = Δp_media(U = 1 m/s) / A_media   ·   A_media = N × face area × pleat factor</Eq>
      <p>
        The operating point solves the quadratic where the two meet. Clean air delivery rate in a size band = Q × mean single-pass efficiency
        (log-uniform over the band). The room balance gives indoor/outdoor ratio = a / (a + k_dep + CADR/V), with outdoor-air leakage a,
        deposition 0.2 h⁻¹ and full penetration of outdoor particles through the envelope.
      </p>
      <p className="mt-2">
        Room-size check: the US EPA sizing chart for particle removal asks for 0.65 CFM of clean air per square foot of floor (8-foot ceiling).
        FiberLab converts the room volume to the floor area of an 8-foot room and compares that with the 0.3–1 µm CADR.
      </p>
      <p className="mt-2">
        Time to clear the room: the same balance over time gives C(t) = C_ss + (C_0 − C_ss) e^(−t/τ) with τ = 1 / (a + k_dep + CADR/V). Starting
        from the no-cleaner level, indoor smoke is nine-tenths of the way to its new level after τ ln 10, assuming a closed, well-mixed room.
      </p>
      <p className="mt-2">
        Today&apos;s AQI: the outdoor reading is turned into PM2.5 with EPA&apos;s breakpoints (May 2024), multiplied by the indoor/outdoor ratio for
        0.3–1 µm particles, and turned back into an AQI. It leaves out indoor sources such as cooking.
      </p>
      <h2 className="mt-12 border-t border-rule pt-4 text-2xl font-semibold">5. Checks</h2>
      <ul className="mt-3 list-disc space-y-1.5 pl-6">
        <li>C_c ≈ 2.9 and D ≈ 6.8×10⁻¹⁰ m²/s at 0.1 µm; the most penetrating size falls between 0.05 and 0.8 µm for every preset.</li>
        <li>Diffusion dominates at 20 nm, and interception plus impaction at 5 µm. Penetration squares when thickness doubles; Δp is linear in velocity and thickness.</li>
        <li>A nanofibre layer beats coarse media on quality factor. The operating point satisfies the fan–filter balance exactly.</li>
        <li>Going from one filter to a four-filter cube multiplies clean air by about 3.6× in the model; Holder et al. measured +261% (3.6×).</li>
      </ul>
      <h2 className="mt-12 border-t border-rule pt-4 text-2xl font-semibold">6. Limits</h2>
      <ul className="mt-3 list-disc space-y-1.5 pl-6">
        <li>No electrostatic capture: charged synthetic and N95-type media perform much better than this model at the same Δp, so absolute efficiencies are lower bounds.</li>
        <li>Clean media only (no loading), uniform fibres, no pleat-channel losses, and an illustrative fan curve.</li>
      </ul>
      <h2 className="mt-12 border-t border-rule pt-4 text-2xl font-semibold">References</h2>
      <ol className="mt-3 list-decimal space-y-2 pl-6 text-sm">
        <li>Przekop R. Estimation of filtration efficiency: from simple correlations to digital fluid dynamics. <i>Chem Process Eng</i> 2017;38(1):31–50. doi:10.1515/cpe-2017-0004. <a className="link" href="https://journals.pan.pl/Content/105865/PDF/03-paper-Przekop.pdf">PDF</a></li>
        <li>Bulejko P. Numerical comparison of prediction models for aerosol filtration efficiency applied on a hollow-fiber membrane pore structure. <i>Nanomaterials</i> 2018. <a className="link" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6027286">PMC6027286</a></li>
        <li>Lee S, Bui-Vinh D, Baek M, Kwak DB, Lee H. Modeling pressure drop values across ultra-thin nanofiber filters with various ranges of filtration parameters under an aerodynamic slip effect. <i>Sci Rep</i> 2023. <a className="link" href="https://www.nature.com/articles/s41598-023-32765-4">nature.com</a></li>
        <li>Holder AL, et al. Impact of do-it-yourself air cleaner design on the reduction of simulated wildfire smoke in a controlled chamber environment. <i>Indoor Air</i> 2022. <a className="link" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC9828579">PMC9828579</a></li>
        <li>US Environmental Protection Agency. <i>Guide to Air Cleaners in the Home</i>, 2nd edition (Portable Air Cleaner Sizing for Particle Removal). <a className="link" href="https://www.epa.gov/indoor-air-quality-iaq/guide-air-cleaners-home">epa.gov</a></li>
        <li>US Environmental Protection Agency. Air Quality System: AQI breakpoints. <a className="link" href="https://aqs.epa.gov/aqsweb/documents/codetables/aqi_breakpoints.html">aqs.epa.gov</a></li>
      </ol>
    </article>
  );
}
