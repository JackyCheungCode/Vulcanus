# Vulcanus — Porsche Design System Landing Page Template

Standalone Vite project containing the Porsche Design System v4 Landing Page source.

## Provenance
- Upstream: https://github.com/porsche-design-system/examples (branch `v4`)
- Original template: `templates/src/landing-page/1/`
- PDS Components JS: 4.8.0; Tailwind CSS: 4.3.3; Vite: 8.3.2
- HTML, CSS and page JavaScript are retained as upstream source.
- The user confirms authorization for production use of the supplied Porsche media.

## Requirements
- Node.js 22.23.4 (pinned in `.nvmrc`; satisfies the Cloudflare CLI engine requirement)
- npm 11.12.1 (pinned in `package.json`)

## Run locally
```sh
npm install
npm run dev
npm run build
npm run preview
```

Build output: `dist/`. The Vite entry is emitted as `dist/index.html` so the landing page is served from the Worker root URL.

## Cloudflare Workers
This project targets **Cloudflare Workers with Static Assets**. It is not a Pages project.

- `cloudflare.config.ts` names the existing Worker `vulcanus`.
- `cf:preview` builds the site and uploads a preview without switching production traffic.
- `cf:deploy` builds and publishes the static asset bundle to the production Worker. Run this only after reviewing the preview.
- The static asset directory is the Vite build output, `dist/`.

Commands:
```sh
npm install
npm run cf:preview
# After preview verification and explicit production release approval:
npm run cf:deploy
```

The deployment uses the Cloudflare CLI (`cf`), not Wrangler or Cloudflare Pages. The `cf` CLI is pinned as a project dev dependency.

## Media status
The poster and all eight referenced WebP images are included in `public/assets/`.
The two original hero video files are intentionally skipped for now:
- MP4: https://raw.githubusercontent.com/porsche-design-system/examples/v4/templates/public/assets/mood-porsche-gts.mp4
- WebM: https://raw.githubusercontent.com/porsche-design-system/examples/v4/templates/public/assets/mood-porsche-gts.webm

Place those two files in `public/assets/` with the exact filenames above to restore hero video playback. Until then, the existing WebP poster remains the visual fallback.

## Upstream demo content
The original page source is intentionally unmodified. Before treating this template as a finished customer-facing Vulcanus page, review its upstream demo content: placeholder headings and copy, `href="#"` links, sample region selector, and the demonstration-only warning in `main.js`. Those items are not silently rewritten as part of this source-preservation task.

## Build configuration
`vite.config.js` is a standalone single-page adaptation of the upstream template workspace configuration. It injects the Porsche Design System component chunks, fonts, icons and loader, and uses Tailwind CSS 4 with Lightning CSS.
