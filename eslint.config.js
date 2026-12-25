import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

export default tseslint.config(
  // apps/mobile es un proyecto Expo con su propio lint (npx expo lint).
  // Worktrees de agentes, copias temporales y reportes no son código del proyecto: sin esto
  // el lint revisaba 3-4 copias del repo (conteos inflados y minutos de ejecución).
  {
    ignores: [
      "dist",
      "dev-dist",
      "tmp",
      "tmp_package",
      "apps",
      "backups",
      ".claude",
      ".kilo",
      "**/worktrees/**",
      "playwright-report",
      "test-results",
      "coverage",
    ],
  },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "@typescript-eslint/no-unused-vars": "off",
    },
  },
);
