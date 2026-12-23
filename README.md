# FiberLab

**Live site: https://boandme.github.io/future-materials-project/**

Design fibrous air-filter media from the fibres up (single-fibre filtration theory: diffusion, interception, impaction,
Kuwabara flow, slip correction) and see what it does in a DIY air cleaner: fan–filter operating point, clean air delivery
rate by particle size, and a room's indoor/outdoor smoke ratio.

```bash
npm install
npm run dev        # http://localhost:3000
npm test
```

- `lib/filtration.ts`: particle and single-fibre physics, penetration, pressure drop, quality factor
- `lib/system.ts`: fan curve, operating point, CADR, room mass balance; `lib/presets.ts`: illustrative media
- `app/api/media`, `app/api/system`: API route handlers

Hosted on GitHub Pages: every push to `main` builds the static site, where the API handlers (`route.api.ts`) run in the browser. On a Node host, `npm run build && npm start` serves the same handlers as API routes. No environment variables. Mechanical capture only (no electret charge).
