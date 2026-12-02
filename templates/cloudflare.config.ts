import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "vulcanus",
    compatibilityDate: "2026-12-02",
    workersDev: true,
    previewUrls: true,
  },
});
