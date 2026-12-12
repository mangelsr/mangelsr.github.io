# mangelsr.dev — Personal Portfolio

Personal website and professional portfolio for **Miguel Sanchez**, built with **Astro**, **TypeScript**, and **Three.js**, statically deployed to GitHub Pages (`https://mangelsr.dev`).

## Features

- **Professional Portfolio (`/`)**: hero introduction, work experience, technical skills, education, and contact links.
- **Game Dev & Interactive Lab (`/gamedev`)**: showcase of game development repositories paired with an interactive Three.js 3D diorama stage (`dungeon`, `vortex`, `ballistics`, `combat`, `arcade`), featuring wireframe toggle, auto-rotation, seed reroll, and live telemetry (FPS, triangles, and draw calls).
- **Bilingual Support (EN / ES)**: localized copy via `BiText.astro` with language preference persisted in `localStorage`.
- **Light / Dark Theme**: supports `dark` and `light` themes with initial `prefers-color-scheme` detection, `localStorage` persistence, and theme-synchronized Three.js scene palettes.

## Tech Stack

- [Astro](https://astro.build/) (`^7.4.14`, `static` output)
- [Three.js](https://threejs.org/) (`^0.174.0`)
- [TypeScript](https://www.typescriptlang.org/) (`^7.0.2`, `astro/tsconfigs/strict`)
- `@astrojs/check` (`^0.9.12`)
- Package manager: `pnpm` (`12.21.0`)

## Project Structure

```text
.
├── .github/
│   └── workflows/
│       └── deploy.yml          # Automated GitHub Pages deployment
├── public/
│   └── favicon.svg
├── src/
│   ├── components/             # Astro sections and UI components (Hero, Navbar, BiText, etc.)
│   ├── data/
│   │   ├── profile.ts          # Bilingual profile, experience, skills, and education data
│   │   └── gamedev.ts          # Game projects, diorama presets, and game dev stack data
│   ├── layouts/
│   │   └── Layout.astro        # Base layout, meta tags, theme and language initialization
│   ├── pages/
│   │   ├── index.astro         # Main portfolio page (/)
│   │   └── gamedev.astro       # Game development portfolio (/gamedev)
│   ├── scripts/
│   │   ├── threeScene.ts       # Interactive 3D background for the main portfolio
│   │   └── gameDevStage.ts     # Interactive 3D dioramas and stage controller for /gamedev
│   └── styles/
│       └── global.css          # Global styles and theme variables
├── astro.config.mjs
├── package.json
├── pnpm-workspace.yaml
└── tsconfig.json
```

## Prerequisites & Local Development

Requires **Node.js** and **pnpm** (`12.21.0`).

```bash
# Install dependencies
pnpm install

# Start the development server
pnpm dev

# Run Astro and TypeScript diagnostics
pnpm check

# Build the static site into ./dist
pnpm build

# Preview the production build locally
pnpm preview
```

## Deployment

The repository includes [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which triggers on pushes to `master` or `main` (or manually via `workflow_dispatch`), builds the site using `withastro/action@v6`, and deploys it to GitHub Pages with `actions/deploy-pages@v4`.

## License

Distributed under the MIT License. See [`LICENSE`](LICENSE) for details.
