import fs from "fs";
import path from "path";
import { defineNuxtConfig } from "nuxt/config";
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  ssr: process.env.npm_lifecycle_event !== `generate`,
  srcDir: `app`,
  buildDir: `./generate/.nuxt`,
  nitro: {
    output: {
      dir: `./generate/.output`,
      publicDir: `./generate/dist`,
    },
  },
  hooks: {
    // Nuxtが静的生成時にルート直下へ自動作成するdistリンクを削除（実体はgenerate/dist）
    close: () => {
      const link = path.resolve(__dirname, `dist`);
      if (fs.lstatSync(link, { throwIfNoEntry: false })?.isSymbolicLink()) {
        fs.unlinkSync(link);
      }
    },
  },
  app: {
    // GitHubPages反映時はリポジトリ名の追加が必要
    baseURL: process.env.npm_lifecycle_event === `generate` ? `/vue-nuxt/` : `/`,
  },
  css: [`@/style/index.css`],
  components: {
    global: true,
    dirs: [`@/components`],
  },
  vite: {
    resolve: {
      alias: {
        "@": path.resolve(__dirname, `app`),
      },
    },
    plugins: [tailwindcss()],
  },
  modules: [`@pinia/nuxt`, `@vite-pwa/nuxt`],
  imports: {
    presets: [
      {
        from: `pinia`,
        imports: [`createPinia`],
      },
    ],
  },
  pwa: {
    registerType: `autoUpdate`,
    manifest: {
      id: `jp.memotea`,
      name: `Memotea`,
      short_name: `Memotea`,
      description: `メモ帳、TODOアプリ`,
      display: `standalone`,
      orientation: `any`,
      theme_color: `#000000`,
      background_color: `#000000`,
      start_url: process.env.npm_lifecycle_event === `generate` ? `/vue-nuxt/` : `/`,
      icons: [
        {
          src: `favicon.png`,
          sizes: `256x256`,
          type: `image/png`,
        },
      ],
    },
    devOptions: {
      enabled: true,
      suppressWarnings: true,
      navigateFallbackAllowlist: [/^\/$/],
      type: `module`,
    },
  },
});
