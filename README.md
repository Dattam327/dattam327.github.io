# dattam327.github.io

My engineering portfolio, live at https://dattam327.github.io. It's a React and three.js site built around an interactive exploded view of my Virion v2 underwater vehicle design, with pages for my other projects and work.

## How it works

- React 18 + TypeScript, built with Vite. Hash routing, so every page works on GitHub Pages without server rewrites.
- Virion viewer: per-part glTF meshes exported from the Fusion model (`src/assets/models/`, mm, X forward, Z up), coloured and exploded from `src/data/virion-parts.json`. The thrusters are stand-in shapes because the vendor model can't be redistributed.
- The Fusion MCP and telemetry demos run entirely in the browser and say so on the page. Virion numbers are calculated or simulated and labelled that way.
- Contact details and the resume link live in `src/data/site.ts`; a `null` field is hidden everywhere.

## Run it locally

```bash
npm ci
npm run dev      # http://localhost:5173
npm run build    # output in dist/
```

## Deploy

`.github/workflows/deploy.yml` builds on every push to `main` and publishes `dist/` to GitHub Pages (Settings > Pages > Source: GitHub Actions).
