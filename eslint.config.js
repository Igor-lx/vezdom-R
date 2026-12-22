import js from "@eslint/js";
import ts from "typescript-eslint";
import hooks from "eslint-plugin-react-hooks";
import prettier from "eslint-config-prettier/flat";
export default ts.config(
  { ignores: ["dist", "dist-demo", "coverage", "test-results", "playwright-report"] },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [js.configs.recommended, ...ts.configs.recommended, hooks.configs.flat.recommended],
  },
  prettier,
);
