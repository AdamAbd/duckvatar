import { fileURLToPath } from "node:url";
import { defineConfig } from "vite-plus";

export default defineConfig({
  resolve: {
    // Read the library from source so the playground needs no build step.
    alias: {
      "duckvatar/dom": fileURLToPath(new URL("../../packages/core/src/dom.ts", import.meta.url)),
      duckvatar: fileURLToPath(new URL("../../packages/core/src/index.ts", import.meta.url)),
    },
  },
});
