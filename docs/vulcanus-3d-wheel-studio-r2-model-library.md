# Vulcanus 3D Wheel Studio — R2 Model Library

The Wheel Studio reads its model catalogue from the Cloudflare R2 bucket `vulcanus-wheel-models`. The Worker accesses the bucket through the `WHEEL_MODELS` binding. The bucket is not exposed as a public R2 endpoint; catalogue, preview and GLB reads are served through same-origin Worker routes.

## Object layout

Create one directory per brand and model. R2 uses object-key prefixes (not real folders).

```text
wheel-models/
  BBS/
    FI-R/
      model.glb
      preview.webp
      metadata.json
    LM/
      model.glb
      preview.webp
      metadata.json
  HRE/
    ...
  ADV.1/
    ...
  VULCANUS/
    ...
```

The prefix is case-sensitive. Brand and model directory names may contain letters, numbers, spaces, dots, underscores and hyphens. Use exactly two path segments below `wheel-models/`.

## Required files

- `model.glb`: a binary glTF model. GLB is the recommended single-file format because geometry, materials and embedded textures travel together.
- `preview.webp`: a thumbnail image used by the model-selection cards.
- `metadata.json`: the searchable catalogue data and optional wheel specifications.

## Metadata example

Save this as `wheel-models/BBS/FI-R/metadata.json`:

```json
{
  "brand": "BBS",
  "model": "FI-R",
  "construction": "Monoblock",
  "design": "Y-spoke",
  "modelFile": "model.glb",
  "previewFile": "preview.webp",
  "specs": {
    "diameter": 20,
    "width": 10,
    "pcd": "5x112",
    "et": 25,
    "centreBore": 66.6,
    "boltCount": 5
  }
}
```

`brand` and `model` are optional because the directory names are used as fallbacks. `modelFile` and `previewFile` are optional and default to `model.glb` and `preview.webp`. These file names must be single path segments; nested paths are intentionally not accepted.

## API routes

| Route | Purpose |
|---|---|
| `GET /api/wheel-models` | Lists valid model metadata and card URLs |
| `GET /api/wheel-models/{brand%2Fmodel}/preview` | Streams the model preview |
| `GET /api/wheel-models/{brand%2Fmodel}/model` | Streams the GLB model |

The API enumerates `metadata.json` objects under `wheel-models/`, reads metadata, and ignores malformed entries. Object keys are not returned in the catalogue payload. No R2 S3 credentials or public bucket URL are required in the browser.

### Legacy root-level GLB files

For compatibility during initial setup, standalone `.glb` files uploaded directly at the bucket root are also discovered. The Worker derives a brand and model label from the filename; for example, `free_bbs_lm_gold_wheels_-_low_poly.glb` is displayed as **BBS LM Gold**. If no `preview.webp` exists, the preview route returns a generated placeholder image. This compatibility path is intended for initial imports; organize future assets using the canonical `wheel-models/{brand}/{model}/` layout and metadata.

## Upload and refresh

1. Open Cloudflare Dashboard → R2 Object Storage → `vulcanus-wheel-models`.
2. Upload the files using the exact object keys above. A root-level GLB is accepted for initial imports, but the canonical directory structure is preferred.
3. Reload the Wheel Studio page. The catalogue is read on page load; no code change or redeployment is needed when adding or replacing model assets.
4. Select **Customize model** to load the GLB into the existing editor. Local file import remains available as a fallback.

## Model preparation guidance

- Export wheel models in a consistent coordinate system, with the wheel axis aligned to the editor's expected front/side orientation.
- Apply transforms and use meaningful mesh names when separate component visibility/material editing is required.
- Keep preview images square or near-square with a neutral background.
- Optimize GLB size and texture resolution for browser delivery. The current API streams GLB objects as a single response; use a reasonably sized optimized GLB.
- A GLB model is visual source geometry, not a manufacturing-ready CAD deliverable. Engineering fitment checks remain subject to the Studio's documented scope and limitations.

## Deployment and environment

The R2 binding is declared in `templates/cloudflare.config.ts` for the Cloudflare CLI preview flow and in `templates/wrangler.jsonc` for the Wrangler deployment path. The feature branch preview and production configuration point to the same bucket because the model library is read-only from the Worker; there is no public upload endpoint. Do not add write routes without separately designing authentication and authorization.
