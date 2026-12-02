# Vulcanus — Porsche Design System Landing Page Template

Standalone Vite project containing the Porsche Design System v4 Landing Page source.

## Provenance
- Upstream: https://github.com/porsche-design-system/examples (branch `v4`)
- Original template: `templates/src/landing-page/1/`
- PDS Components JS: 4.8.0; Tailwind CSS: 4.3.3; Vite: 8.3.2
- HTML, CSS and page JavaScript are retained as upstream source.
- The user confirms authorization for production use of the supplied Porsche media.

## Requirements
Node.js >= 22.23.4 and npm.

## Run
```sh
npm install
npm run dev
npm run build
npm run preview
```
Build output: `dist/`.

## Media status
The poster and all eight referenced WebP images are included in `public/assets/`.
The two original hero video files are not yet in this repository because the GitHub binary transfer for the multi-megabyte video files failed:
- MP4: https://raw.githubusercontent.com/porsche-design-system/examples/v4/templates/public/assets/mood-porsche-gts.mp4
- WebM: https://raw.githubusercontent.com/porsche-design-system/examples/v4/templates/public/assets/mood-porsche-gts.webm

Place those two files in `public/assets/` with the exact filenames above to restore the hero video. The poster fallback is already included.

## Build configuration
`vite.config.js` is a standalone single-page adaptation of the upstream template workspace configuration. It injects the Porsche Design System component chunks, fonts, icons and loader, and uses Tailwind CSS 4 with Lightning CSS.
