# CLAUDE.md

このファイルは、このリポジトリで作業する Claude Code 向けのガイドです。

## このリポジトリの役割

「Memotea」— メモ帳・TODO アプリ（Nuxt 4 + Vue 3）。バックエンドは持たず、データはブラウザの `localStorage` に保存する。
PWA（`@vite-pwa/nuxt`）として動作し、`pnpm build:pages`（`generate` の静的出力＋ Storybook）を GitHub Pages
（`/vue-nuxt/`、Storybook は `/vue-nuxt/storybook/`）にデプロイする。

## よく使うコマンド

パッケージマネージャーは **pnpm 固定**（`preinstall` の `only-allow` で npm/yarn を拒否）。Node.js/pnpm のバージョンは
`package.json` の `engines`（`.nvmrc` と一致）を正とする。

```sh
pnpm install          # 依存関係のインストール（postinstall で nuxt prepare、prepare で husky install と playwright install）
pnpm dev              # 開発サーバ起動（:3000）
pnpm build            # 本番ビルド（SSR）
pnpm generate         # 静的サイト生成（ssr: false の SPA・baseURL=/vue-nuxt/、出力先 dist/、GitHub Pages 用）
pnpm preview          # ビルド結果のプレビュー
pnpm lint:format      # Prettier チェック（fix:format で自動整形）
pnpm lint:style       # Stylelint チェック（fix:style で自動修正）
pnpm lint:script      # ESLint チェック（fix:script で自動修正）
pnpm lint:type        # 型チェック（nuxt typecheck = vue-tsc。自動修正なし）
pnpm test:unit        # Vitest（unit/）
pnpm test:coverage    # Vitest + カバレッジ
pnpm test:e2e         # Playwright（e2e/、webServer として pnpm dev を起動）
pnpm uiux             # Storybook 起動（:6006）
pnpm build:uiux       # Storybook の静的ビルド（出力先 .storybook/）
pnpm build:pages      # GitHub Pages 用ビルド（generate のあと Storybook を dist/storybook/ に出力）
pnpm test:uiux        # Vitest addon（ブラウザモード・Chromium）で全ストーリーの描画を検証
```

単一テストの実行例: `pnpm test:unit unit/test/store/page/list.test.ts` / `pnpm test:e2e list.spec.ts`

- `.husky/pre-commit` が `fnm env --use-on-cd` で Node を切り替えたうえで `lint:format` → `lint:style` → `lint:script`
  → `lint:type` を実行する（テストはコミット時には走らない）。
- CI（`.github/workflows/ci.yml`）は PR（opened / synchronize / reopened）で `build:pages` → GitHub Pages デプロイ →
  lint 4種（format/style/script/type）→ `test:uiux` → `test:unit` → `test:e2e` を実行する。main への push ではトリガーされない。

## アーキテクチャ

`srcDir` は `app/`、`@` エイリアスは `app/` を指す。

```
app/pages        ルーティング（[listId] / [listId]/[mainId] / [listId]/conf / [listId]/list）。ページは store を props で渡すだけの薄い層
app/components   page/（画面本体）・popup/・input/・icon/。global 登録され、ディレクトリ名がプレフィックス（PageList, PopupDialog, IconPlus 等）
app/store        状態とロジックのすべて。app.ts（全体共通: 定数・ルーター・初期化）、page/（list,main,sub,conf）、popup/（date,time,dialog,notice）。集約用の index.ts はなく各ファイルを直接 import する
app/middleware   router.global.ts — 起動時に localStorage の `route` へ遷移、戻る操作時の遷移先置換
app/plugins      directive.ts（v-focus）、events.ts（長押しを longclick/longtouch カスタムイベントとして発火）
app/locale       i18next の翻訳リソース（ja.ts / en.ts）
app/style        Tailwind 4 と併用するグローバル CSS（index.css がエントリで theme/anime/trans/variant/utility を読み込む）
app/public       静的ファイル（favicon.png は PWA アイコンを兼ねる）
server/routes    バックアップ用エンドポイント（GET/POST /backup、server/memotea.bak を読み書き）。開発用途
unit             Vitest（test/store・test/components、fixture/ にマウント用ヘルパー、memotea.bak がテストデータ）
e2e              Playwright（fixture/fixture.ts、test/*.spec.ts、memotea.bak が初期データ）
uiux             Storybook（main.ts、stories/{page,popup,parts}、mock/mock.ts がデータ投入）
```

### データモデル

リスト（list）→ タスク（main）→ サブタスク（sub）の3階層。各ストアの `state.data` は `sort`（ID配列）と `data`（ID→項目）の
組で、main/sub は親IDをキーにした入れ子になっている。特殊IDは `app.refer.constant.id`（Inbox: `list0000000000000`、
Trash: `list9999999999999`）。

### ストアの書き方（独自パターン）

Pinia を使うが `useXStore()` コンポーザブルとしては使わない。各ストアファイルは以下の構成で、plain object をデフォルト
エクスポートする。新しいストアもこの形に揃える。

```ts
const refer: { ... } = { init: ..., /* 非リアクティブな定数・作業用変数（ドラッグ/スワイプ状態など） */ };

const useStore = defineStore(`name`, () => {
  const state: { ... } = reactive({ ... });              // リアクティブな状態（refer/state は型注釈を明示する）
  const render = reactive({                               // 引数付き getter: computed が関数を返す
    classStatus: computed(() => (arg: { id: string }) => ...),
  });
  const handle = { init: async () => { ... }, ... };       // アクション
  return { state, render, handle };
});

const store = useStore(createPinia());
export default { refer, state: store.state, render: store.render, handle: store.handle };
```

- 呼び出し側は `import app from "@/store/app"` / `import list from "@/store/page/list"` で直接 import し、`list.state.x` / `list.render.x({...})` /
  `list.handle.x({...})` でアクセスする。関数の引数は `arg: { ... }` の単一オブジェクトにする慣習。
- **永続化**: list/main/sub/conf は `handle.init()` で `localStorage`（キー `list`/`main`/`sub`/`conf`）から読み込み、
  `watch(..., { deep: true })` で書き戻す。`process.client` でガードする。初期化順は `app.handle.init()` に集約
  （i18next → conf → sub → main → list）。
- 画面遷移は `app.handle.routerList/routerMain/routerSub/routerConf/routerBack` を使う。

### コンポーネント

- `<script setup lang="ts">` の Composition API のみ。Props は `defineProps<{...}>()`（必要に応じ `withDefaults`）で型定義する。
- `page/*.vue` と `popup/*.vue` は **ストアそのものを props で受け取る**（`defineProps<{ list: typeof storeList }>()`）。
  ページ（`app/pages`）やストーリー・ユニットテストがストアを渡す。これにより Storybook / Vitest でもそのまま描画できる。
  ESLint の `vue/no-mutating-props` はこの設計のため無効化している。
- `input/*.vue` は `inheritAttrs: false` + `v-bind="$attrs"` で素の要素をラップする。`app.render.attrClass/attrAlmost`
  で class とそれ以外の属性を振り分けるパターンがある。
- スタイルはテンプレートに Tailwind ユーティリティを直接書く。`theme-*`・`anime-*`・`trans-*` は `app/style/` の独自クラス。
  テーマ・文字サイズ・アニメ速度は `app.vue` が `<Html>` に付けるクラス（`light`/`dark`、`text-*`、`slow`/`just`/`fast`）で切り替える。
- 表示文字列は `i18next.t(...)` を使い、`app/locale/ja.ts` と `en.ts` の両方にキーを追加する。

## コーディング規約

- Prettier は `printWidth: 120`。文字列リテラルはバッククォートで統一されている。
- インラインの `eslint-disable` は使えない（`eslint.config.js` の `noInlineConfig: true`）。ルール違反はコードを直す。
- `any` は使わず型を定義する。未使用の変数・import は削除する。
- 型チェックは `tsconfig.json` の `strict` に加え `noUncheckedIndexedAccess`・`noImplicitReturns`・`noImplicitOverride`
  が有効。`state.data.data[id]` のようなインデックスアクセスは `undefined` を含む型になるため、ガードしてから使う。
- Nuxt の自動 import（`ref`/`computed`/`useRouter`/`defineStore` 等）は ESLint の globals に登録済み。Vitest・Storybook
  では `unplugin-auto-import` と `unplugin-vue-components`（`directoryAsNamespace`）で同じ状態を再現しているため、
  自動 import の対象を増やす場合は `unit/vitest.config.ts` と `uiux/main.ts` も合わせて更新する。

## テスト

- **Unit（Vitest + happy-dom）**: ストア（`unit/test/store/`）とコンポーネント（`unit/test/components/`）を対で持つ。
  `unit/fixture/base.ts` の `init()`/`loadData()`（`unit/memotea.bak` をストアに投入）で初期化し、
  `vi.stubGlobal("process", { client: true })` と `vue-router` のモックを使う。コンポーネントテストは
  `unit/fixture/{page,popup}/*.ts`（`Base` を継承）の `getWrapper()` で、`render` をスタブしたストアを props に渡してマウントする。
  `app/store/app.ts` のテスト・fixture は従来どおり `unit/{test/store,test/components,fixture}/page/app*.ts` に置かれている。
  ストア・コンポーネントを変更したら対応するテストと fixture も更新する。
- **E2E（Playwright）**: `e2e/fixture/fixture.ts` が `e2e/memotea.bak`（1行目 route、以降 list/main/sub/conf の JSON）を
  `localStorage` に注入してから `/list1111111111111` を開く。長押しやドラッグは `Fixture` のヘルパーを使う。
  データ構造を変えたら `e2e/memotea.bak` と `unit/memotea.bak` の両方を更新する。
- **Storybook**: `uiux/mock/mock.ts` でストアにデータを投入し、ストアを props で渡して描画する。テストは
  `@storybook/addon-vitest`（`uiux/vitest.config.ts`）で実行し、`main.ts` の `viteFinal` がそのまま適用される。
