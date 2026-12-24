import path from "path";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vitest/config";
import AutoImport from "unplugin-auto-import/vite";
import Components from "unplugin-vue-components/vite";

export default defineConfig({
  test: {
    globals: true,
    include: [`unit/test/**/*.test.ts`],
    environment: `happy-dom`,
    coverage: {
      reportsDirectory: `./generate/coverage`,
    },
    execArgv: [`--no-experimental-webstorage`],
    alias: {
      "@": path.join(import.meta.dirname, `../app`),
    },
  },
  plugins: [
    vue(),
    AutoImport({
      imports: [`vue`, `pinia`, `vue-router`],
      dts: false,
    }),
    Components({
      dirs: [`./app/components`],
      directoryAsNamespace: true,
      dts: false,
    }),
  ],
});
