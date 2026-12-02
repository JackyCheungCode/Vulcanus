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
npm ci
npm run dev
npm run build
npm run preview
```

Build output: `dist/`. The Vite root is the original landing-page directory, so the generated entry is `dist/index.html` and is served from the Worker root URL. The CI workflow generates and commits `package-lock.json` after a successful build.

## Cloudflare Workers
This project targets **Cloudflare Workers with Static Assets**. It is not a Pages project.

- `cloudflare.config.ts` names the existing Worker `vulcanus`.
- `cf:preview` builds the site and uploads a Worker Preview without switching production traffic.
- `cf:deploy` builds and publishes the static asset bundle to the production Worker.
- The static asset directory is the Vite build output, `dist/`.
- The account ID is pinned in `cloudflare.config.ts`; the preview workflow reads `CLOUDFLARE_API_TOKEN` from GitHub Actions secrets.

To enable automatic preview uploads from CI, add a repository Actions secret named `CLOUDFLARE_API_TOKEN` with Workers deployment permissions. Without that secret, CI still installs dependencies, builds, and validates the Workers configuration, but skips uploading the preview.

Preview:
```sh
npm ci
npm run cf:preview
```

Production (only after preview verification and explicit release approval):
```sh
npm run cf:deploy
```

The production command uses `cf deploy ./dist --force` because the currently deployed `vulcanus` bootstrap Worker was originally uploaded through the Cloudflare API. `--force` allows the intended transition to the assets-only Worker and may overwrite conflicting remote Worker configuration. Review the target and preview before running it.

The deployment uses the Cloudflare CLI (`cf`), not Wrangler or Cloudflare Pages.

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
