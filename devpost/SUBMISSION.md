# Project name
FiberLab

# Tagline
Design an air-filter material from the fibres up, then see the clean air it delivers. Single-fibre filtration physics connected to a fan's operating point and a smoky room.

# About the project

## Inspiration
During wildfire smoke events, health agencies tell people to stay indoors and run an air cleaner. Commercial purifiers sell out, so many people build one: a box fan with a furnace filter taped on. Holder et al. (Indoor Air, 2022) tested these DIY cleaners in simulated wildfire smoke. The simplest one, a single MERV 13 filter on a box fan, delivered 111 CFM of clean air. Anything that increased airflow or **reduced the pressure drop across the filter** increased that, up to **+261%** for four filters in a Corsi–Rosenthal box.

That struck me as a materials science problem in disguise. How well a filter cleans a room depends on the fibres (how they catch particles of each size, and how much they resist airflow) and on the device (where the fan's curve meets that resistance). Textbooks cover the first half, and DIY guides cover the second. I wanted a tool that connects fibre diameter to a room's smoke level.

## What it does
- **Media designer.** Set the fibre diameter, solidity (packing density) and thickness for up to three layers, for example a 300 nm electrospun nanofibre layer on a coarse scrim. FiberLab computes:
  - capture efficiency for every particle size from 10 nm to 10 µm;
  - the most penetrating particle size;
  - pressure drop and the quality factor (−ln P / Δp);
  - a chart of single-fibre efficiency by mechanism (diffusion, interception, impaction, and diffusion–interception), showing why a weakest particle size exists.

  You can compare against preset media: coarse furnace media, fine furnace media, HEPA-type glass microfibre, and nanofibre on spunbond.
- **Air-cleaner designer.** Put the media in one 20″ filter on a box fan, or in a four-filter cube. Set the pleat factor and the fan curve. FiberLab solves the operating point where fan pressure equals filter resistance, then gives the airflow, the speed through the media, the clean air delivery rate (CADR) by size band, and the steady-state indoor/outdoor smoke ratio for a room you specify.
- **The first screen shows the point.** The landing page runs the model live: on the same box fan with the same media, one filter gives 58 CFM of clean air and leaves a 40 m³ room at 16% of outdoor smoke, while the four-filter cube gives 208 CFM and 5%.
- **Room-size check.** Every design is checked against the US EPA sizing chart for particle removal (0.65 CFM of clean air per square foot of floor, for an 8-foot ceiling). The default four-filter cube gives 208 CFM for 0.3–1 µm particles, so it covers a 40 m³ room (about 177 ft², which needs 115 CFM) and rooms up to about 320 ft². Because the model leaves out electret charge, that check is on the safe side.
- **Check against measurements.** The app compares its predicted gain from one filter to a four-filter cube with Holder et al.'s measurement, and explains why its absolute numbers run low.

## Scientific principles
- **Particle transport:** Cunningham slip correction and Stokes–Einstein diffusion.
- **Single-fibre capture (classical theory):** with the Kuwabara hydrodynamic factor Ku = −ln(α)/2 − 3/4 + α − α²/4:
  - diffusion E_D = 2.9 Ku^(−1/3) Pe^(−2/3) + 0.62 Pe^(−1),
  - interception E_R = (1−α)/Ku · R²/(1+R),
  - impaction E_I = Stk·J/(2Ku²),
  - the diffusion–interception term E_DR = 1.24 R^(2/3)/(Ku Pe)^(1/2).

  These are combined as independent deterministic and stochastic capture (correlations as compiled by Przekop, 2017).
- **Media:** penetration P = exp(−4αEL/(π d_f(1−α))). Pressure drop comes from drag in the Kuwabara cell, Δp = 16 μαUL/(Ku d_f²). Layers combine in series.
- **Device:** a quadratic fan curve meets linear media resistance, and more media area (more filters, deeper pleats) lowers the face velocity. That cuts the pressure drop and also raises single-pass efficiency for sub-micron particles, because slower air gives diffusion more time.
- **Room:** a steady-state mass balance, C_in/C_out = a/(a + k_dep + CADR/V).

## How we built it
I built it as a Next.js (App Router, TypeScript) app with Tailwind CSS. The physics lives in two API route handlers (`/api/media`, `/api/system`), which the live GitHub Pages site runs in the browser, and the log-scale and fan-curve charts are custom SVG. All of the filtration theory, the operating-point solver and the room model are custom TypeScript, checked by 13 automated tests (Vitest):
- slip correction ≈ 2.9 and diffusivity ≈ 6.8×10⁻¹⁰ m²/s at 0.1 µm;
- the Kuwabara closed form;
- the most penetrating size falls between 0.05 and 0.8 µm for every preset;
- diffusion dominates small particles and interception/impaction large ones;
- penetration squares when thickness doubles, and pressure drop is linear in velocity and thickness;
- the nanofibre layer beats coarse media on quality factor;
- the operating point balances exactly;
- the room mass balance behaves at both limits;
- the one-filter → four-filter CADR gain lies between 3× and 4.5×.

## Challenges we ran into
- **Electret charge.** Real furnace and N95 media are electrostatically charged, which classical mechanical theory doesn't include. When I tried to make a mechanical-only model match MERV 13 efficiency, the pressure drop came out higher than any box fan could push. Instead of hiding that, I kept the model honest: it predicts 58 CFM where Holder et al. measured 111 CFM for one filter. The app explains why absolute numbers are a lower bound and why ratios between designs are more trustworthy.
- **The ratio that held up.** Without fitting to the measurement, the model says a four-filter cube delivers 3.6× the clean air of one filter. Holder et al. measured +261%, which is also 3.6×. Part of that agreement is surely luck, given the illustrative fan curve, but it shows that the area–pressure-drop physics captures the main reason Corsi–Rosenthal boxes work so well.
- **Thin layers saturating.** A 2 µm nanofibre layer reaches the single-fibre efficiency cap for larger particles, which produces a flat plateau in its curve. It looked like a bug, but it follows from the physics of a very thin layer, so I left it in and explained it.
- **Units.** Fibres in micrometres, thickness in millimetres, flow in CFM, pressure in pascals. I kept SI internally and converted only at the edges.

## Accomplishments that we're proud of
- One continuous model from fibre diameter to a room's smoke level.
- A quantitative check against a published chamber measurement, with an honest account of where the model falls short.
- Clear visual explanations of the most penetrating particle size and of why nanofibres raise the quality factor.

## What I learned
- How diffusion, interception and impaction compete, and why 0.1–0.4 µm particles are the hardest to catch.
- How the operating point couples a device to its material, and why adding filter area is often the cheapest upgrade.
- The large role electrostatic charge plays in modern filter media, and the limits of classical theory.

## What's next
- Electret (charged-fibre) capture models and charge decay over time.
- Filter loading: how pressure drop and efficiency change as smoke builds up, since Holder et al. found heavily loaded filters greatly reduced CADR.
- Fan curves measured with a simple manometer test, and pleat-channel losses.
- Layer optimisation: find the thinnest nanofibre layer that meets a target efficiency at a given pressure drop.

# Impact and feasibility
- **Impact:** Wildfire smoke and airborne infections make clean indoor air a public-health need, and DIY air cleaners are among the cheapest and most accessible tools. FiberLab helps community groups, schools and makers choose designs (more filter area, deeper pleats, better media) that deliver more clean air from the same fan. It also helps materials students and small manufacturers see how fibre diameter, packing and thickness trade efficiency against energy use (pressure drop).
- **Feasibility:** It runs in any browser with no accounts, keys or paid services, and deploys as one Next.js app. The physics is classical, published and fast (a full efficiency curve takes milliseconds). The main limitation, the missing electret charge, is stated in the app and is the next step.

# References
1. Przekop R. Estimation of filtration efficiency: from simple correlations to digital fluid dynamics. Chem Process Eng. 2017;38(1):31–50. doi:10.1515/cpe-2017-0004. https://journals.pan.pl/Content/105865/PDF/03-paper-Przekop.pdf
2. Bulejko P. Numerical comparison of prediction models for aerosol filtration efficiency applied on a hollow-fiber membrane pore structure. Nanomaterials. 2018. https://pmc.ncbi.nlm.nih.gov/articles/PMC6027286
3. Lee S, Bui-Vinh D, Baek M, Kwak DB, Lee H. Modeling pressure drop values across ultra-thin nanofiber filters with various ranges of filtration parameters under an aerodynamic slip effect. Sci Rep. 2023. https://www.nature.com/articles/s41598-023-32765-4
4. Holder AL, et al. Impact of do-it-yourself air cleaner design on the reduction of simulated wildfire smoke in a controlled chamber environment. Indoor Air. 2022. https://pmc.ncbi.nlm.nih.gov/articles/PMC9828579
5. US Environmental Protection Agency. Guide to Air Cleaners in the Home, 2nd edition: Portable Air Cleaners, Furnace and HVAC Filters (Portable Air Cleaner Sizing for Particle Removal chart). https://www.epa.gov/indoor-air-quality-iaq/guide-air-cleaners-home

# Technologies used
Next.js, React, TypeScript, Tailwind CSS, Node.js, SVG, Vitest, Playwright, GitHub Pages

# Built with
Next.js, React, TypeScript, Tailwind CSS, Node.js, SVG, Vitest, Playwright, GitHub Pages

# Links
- GitHub: https://github.com/boandme/fiberlab
- Website: https://boandme.github.io/fiberlab/
