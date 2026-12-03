import { bindings, defineConfig } from "cf/config";

export default defineConfig(({ isPreview }) => ({
  accountId: "52f1f488bd3aa0f0f88f7363fb2a7bdb",
  worker: {
    name: "vulcanus",
    compatibilityDate: "2026-12-02",
    workersDev: true,
    previewUrls: true,
    env: {
      DB: bindings.d1({ id: "17becc3d-386a-4b69-8f3d-a5c49344b817" }),
      // The catalogue is read-only in the Worker; Preview and production share
      // the same model library so uploaded models are visible in both.
      WHEEL_MODELS: bindings.r2({ name: "vulcanus-wheel-models" }),
    },
  },
}));
