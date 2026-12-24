export default {
  printWidth: 120,
  overrides: [
    {
      // 自動生成ファイルのため整形対象外にする（pragma コメントがないファイルは整形されない）
      files: `pnpm-lock.yaml`,
      options: { requirePragma: true },
    },
  ],
};
