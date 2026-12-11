import path from "path";
import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";

// uiux/main.ts の viteFinal（alias・auto-import・Tailwind）は storybookTest が読み込むため、ここでは再定義しない
export default defineConfig({
  plugins: [storybookTest({ configDir: import.meta.dirname, storybookScript: `pnpm uiux` })],
  test: {
    name: `storybook`,
    root: path.join(import.meta.dirname, `..`),
    browser: {
      enabled: true,
      headless: true,
      provider: playwright({}),
      instances: [{ browser: `chromium` }],
    },
  },
});
