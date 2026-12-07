// ESLint flat config — 语法/解析门禁。
// 本仓库的 client.js 是手写的 UMD/模块表产物，lib/* 为纯 ESM；这里只做解析检查，
// 不启用会误报生成代码与测试桩的风格规则，避免 `npm run lint` 变成噪音来源。
import globals from "globals";

export default [
  { ignores: ["node_modules/**", "assets/**"] },
  {
    files: ["**/*.{js,mjs,cjs}"],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: "module",
      globals: { ...globals.node, ...globals.browser },
    },
    rules: {},
  },
];
