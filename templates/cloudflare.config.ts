import { bindings, defineConfig } from "cf/config";

export default defineConfig(({ isPreview }) => ({
  accountId: "52f1f488bd3aa0f0f88f7363fb2a7bdb",
  worker: {
    name: "vulcanus",
    entrypoint: "./src/worker.js",
    compatibilityDate: "2026-12-02",
    workersDev: true,
    previewUrls: true,
    assets: {
      runWorkerFirst: ["/api/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      // Keep preview enquiries isolated from the production D1 database.
      DB: isPreview ? false : bindings.d1({ id: "17becc3d-386a-4b69-8f3d-a5c49344b817" }),
      // The Worker exposes read-only catalogue and asset routes. Both environments
      // intentionally share the same model library; uploads are not exposed publicly.
      WHEEL_MODELS: bindings.r2({ name: "vulcanus-wheel-models" }),
    },
  },
}));
