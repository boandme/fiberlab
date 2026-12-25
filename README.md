# FiberLab

**Live site: https://boandme.github.io/fiberlab/**

For people building a box-fan air cleaner for wildfire smoke, and for students of filter materials. Tell FiberLab your room
and your build (one filter on a box fan, or a four-filter Corsi–Rosenthal cube) and it tells you whether the design is big
enough by the US EPA sizing chart, how much outdoor smoke stays in the room, and gives you a printable build sheet. Underneath,
it designs fibrous filter media from the fibres up.

![Air-cleaner page: verdict for a 177 ft² bedroom, airflow, clean air and indoor smoke](docs/screenshots/05-air-cleaner.png)

## How it works

- **Fibre:** single-fibre filtration theory (diffusion, interception, impaction and their interaction, Kuwabara flow field,
  slip correction) gives capture efficiency for particles from 10 nm to 10 µm.
- **Media:** layers combine in series; the Kuwabara cell model gives pressure drop; the quality factor compares designs.
- **Fan:** an illustrative box-fan curve meets the filters' resistance at one operating point, which sets the airflow.
- **Room:** clean air delivered against smoke leaking in gives the steady indoor/outdoor ratio and the largest room the
  design covers (0.65 CFM per ft², EPA chart).

The model predicts the gain from one filter to the four-filter cube as 3.6×, the same as the chamber measurement of
Holder et al. (Indoor Air 2022), with no fitting.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test
```

- `lib/filtration.ts`: particle and single-fibre physics, penetration, pressure drop, quality factor
- `lib/system.ts`: fan curve, operating point, CADR, room mass balance; `lib/sizing.ts`: EPA room-size check
- `lib/room.ts`: floor area and ceiling in feet or metres, example rooms, build-sheet parts; `lib/presets.ts`: illustrative media
- `app/api/media`, `app/api/system`: API route handlers

Hosted on GitHub Pages: every push to `main` builds the static site, where the API handlers (`route.api.ts`) run in the
browser. On a Node host, `npm run build && npm start` serves the same handlers as API routes. No environment variables.

## Sources

Przekop, Chem Process Eng 2017 (single-fibre correlations); Bulejko, Nanomaterials 2018 (slip and diffusion); Lee et al.,
Sci Rep 2023 (nanofibre pressure drop); Holder et al., Indoor Air 2022 (DIY air cleaner chamber tests); US EPA, Guide to Air
Cleaners in the Home, 2nd ed. (sizing chart). Full references are on the Method page.

## Limits

Mechanical capture only: real furnace filters carry electrostatic charge, so absolute clean-air figures are low and ratios
between designs are the more reliable output. Clean media (no loading), uniform fibres and an illustrative fan curve. This is
a design and teaching model, not a certification of any filter or air cleaner.
