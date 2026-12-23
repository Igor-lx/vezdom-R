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
  {
    files: ["**/*.{ts,tsx}"],
    ignores: ["**/types.ts", "**/*.types.ts", "**/*.d.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "TSTypeAliasDeclaration, TSInterfaceDeclaration, TSTypeLiteral, TSUnionType, TSIntersectionType, TSFunctionType, TSTupleType, TSMappedType, TSConditionalType, TSEnumDeclaration",
          message:
            "Move the contract to a neighboring types.ts or *.types.ts file and import it with import type.",
        },
        {
          selector:
            "TSTypeReference[typeName.name=/^(Record|Pick|Omit|Partial|Required|Exclude|Extract|ReturnType)$/]",
          message: "Name this derived type in the module's types.ts file.",
        },
      ],
    },
  },

  {
    files: ["**/types.ts", "**/*.types.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "ImportDeclaration[importKind!='type'], ExportNamedDeclaration[exportKind!='type'], VariableDeclaration, FunctionDeclaration, ClassDeclaration, TSEnumDeclaration, ExportDefaultDeclaration",
          message:
            "Only type declarations, type imports and type exports belong in a contracts file.",
        },
      ],
    },
  },
  prettier,
);
