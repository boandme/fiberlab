# FiberLab: design an air-filter material from the fibres up, and see what it does to a room

## Problem
Wildfire smoke and airborne infections push millions of people to clean indoor air with filters, and
low-cost DIY air cleaners (a box fan plus furnace filters) are widely used because commercial purifiers sell
out and cost more. Holder et al. (Indoor Air 2022, [PMC9828579](https://pmc.ncbi.nlm.nih.gov/articles/PMC9828579))
measured a box fan with one MERV 13 filter at a clean air delivery rate (CADR) of 111 CFM, and found that
anything that raised airflow or *reduced the pressure drop across the filter* raised CADR, up to +261% for a
four-filter Corsi–Rosenthal box.

So the performance of a filter is a materials question (fibre diameter, packing density, thickness: how
well the media captures particles of each size, and how hard it resists airflow) coupled to a systems question
(where the fan curve meets the filter's resistance). Students, makers and small manufacturers designing
filter media or DIY cleaners have no tool that connects the two.

## Who it helps
Materials and engineering students learning aerosol filtration; makers and community groups building
DIY air cleaners for smoke season; small manufacturers exploring nanofibre or recycled-fibre media.

## Solution
A web app built on classical single-fibre filtration theory:
- **Media designer:** fibre diameter, solidity (packing density), thickness, face velocity, particle density.
  Computes single-fibre efficiency from diffusion (with the Kuwabara factor), interception, impaction and the
  diffusion–interception interaction term (equations as compiled by Przekop, Chem Process Eng 2017), the
  Cunningham slip correction and Stokes–Einstein diffusion (as in PMC6027286), then media penetration
  P = exp(−4αE·L/(π d_f(1−α))). Pressure drop from the Kuwabara cell model. Shows the full efficiency curve
  0.01–10 µm, the most-penetrating particle size, and the quality factor (−ln P / Δp).
- **System solver:** filter area and count (1 filter vs Corsi–Rosenthal box), pleat factor, and an editable fan
  curve; solves the operating point where fan pressure equals filter resistance → airflow → CADR by particle size.
- **Room view:** CADR → air changes per hour and the steady-state indoor/outdoor smoke ratio for a room
  with a given infiltration rate.
- **Material comparisons:** microfibre vs nanofibre layers at equal pressure drop (why nanofibres raise the
  quality factor), thickness vs area trade-offs.

## Novelty
Searches: filtration-theory papers and DIY air cleaner CADR studies (Holder 2022, Dal Porto 2022, Pistochini 2025).
Calculators for single-fibre efficiency exist in textbooks and spreadsheets; I found no interactive tool that goes
from fibre properties to the fan's operating point and a room's smoke reduction.

## Ideas considered
1. FiberLab: fibre-to-room air filter designer (chosen)
2. Biodegradable magnesium implant degradation vs strength simulator
3. Drug-eluting coating release designer (Higuchi / Fickian slab, inverse design)
4. Bone scaffold lattice designer (Gibson–Ashby stiffness matching + permeability)
5. Recycled plastic property estimator
6. PFAS sorbent breakthrough-curve simulator
7. Concrete carbonation / CO2 uptake estimator
8. Battery electrode porosity optimiser

## Scoring (0-10; innovation, scientific understanding, technical feasibility, real-world impact)
| Idea | Innovation | Science | Feasibility | Impact | Mean |
|---|---|---|---|---|---|
| FiberLab | 8 | 9 | 9 | 9 | **8.75** |
| Bone scaffold designer | 8 | 8 | 8 | 7 | 7.75 |
| Drug-eluting coating | 7 | 8 | 8 | 7 | 7.50 |
| Mg implant degradation | 8 | 7 | 6 | 8 | 7.25 |

## Critique and refinement
**R1 "Classical theory ignores electret charge, so real MERV/N95 media beat it."** State clearly that the
model is mechanical-only (a lower bound for charged media) and show the electret limitation; focus on trends
and trade-offs that theory captures well (MPPS, nanofibre advantage, area vs pressure drop).

**R2 "Fan curves are unknown."** Editable quadratic fan curve, with a preset tuned so one MERV-13-like
filter on a box fan lands near the 111 CFM Holder et al. measured; report that as calibration, not validation.

**R3 "Equations can be mis-implemented."** Tests against known limits: MPPS between 0.05 and 0.5 µm for
typical media, efficiency → 1 for large particles, Ku formula values, penetration monotone in thickness,
pressure drop linear in velocity and thickness.

## Final scope
Next.js + TS + Tailwind. `/` landing, `/media` (designer), `/system` (fan + box + room), `/learn` (mechanisms),
`/method`. `lib/filtration.ts`, `lib/system.ts`, tested. API `POST /api/media`, `POST /api/system`.
