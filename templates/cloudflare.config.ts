import { defineConfig } from "cf/config";

export default defineConfig({
  accountId: "52f1f488bd3aa0f0f88f7363fb2a7bdb",
  worker: {
    name: "vulcanus",
    compatibilityDate: "2026-12-02",
    workersDev: true,
    previewUrls: true,
  },
});
