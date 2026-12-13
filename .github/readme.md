# Memotea

## インストール

- Node.js - JS実行環境\
  LTSの最新バージョンを選択（.nvmrcファイルに正確な値を記載）\
  ※ Node.jsを直接使用するよりNode.jsのバージョン管理を使用することを推奨\
  お勧めはfnm（.nvmrcファイルで自動切り替えが可能）

- pnpm - パッケージ管理\
  インストール

  ```
  npm install -g pnpm
  ```

  ※ パッケージ管理には他にもnpm、yarnなど存在するが依存関係の優位性からpnpmを選択

- Git - バージョン管理\
  最新バージョンをサイトからダウンロードしてインストール\
  [https://git-scm.com/downloads](https://git-scm.com/downloads)

- VSCode - エディター\
  各OSの最新バージョンを以下のサイトからダウンロードしてインストール\
  [https://code.visualstudio.com/download](https://code.visualstudio.com/download)

## プラグイン

1. VSCodeの拡張機能の検索で「@recommended」と入力
2. お勧めの拡張機能が表示されるので必要に応じてインストール

## 設定

- .vscode/settings.jsonファイルから自動で反映（何もしなくて良い）

## パッケージ

- パッケージのインストール

  ```
  pnpm i
  ```

## 起動/ビルド

- 開発モードで起動

  ```
  pnpm dev
  ```

- 部品確認モードで起動

  ```
  pnpm uiux
  ```

- 本番モードでビルド

  ```
  pnpm build
  ```

## 保守/管理

- Husky\
  Gitコミット時にリンター（prettier、stylelint、ESLint、typecheck）が実施される\
  これらが正常に動作しない場合コミットは回避される\
  ※ テストは実行時間が長い為、コミット時には実施しない

- CI/CD\
  GitHubのPRマージ時にリンター（prettier、stylelint、ESLint、typecheck）、テスト（storybook、vitest、vue/test-utils、playwright）が実施される\
  これらが正常に動作しない場合マージは回避される

- UI管理\
  GitHubのPRマージ時にアプリとStorybookのデプロイが行われる為、以下URLにて動作確認可能\
  https://hosotani422.github.io/vue-nuxt/
  https://hosotani422.github.io/vue-nuxt/storybook/
