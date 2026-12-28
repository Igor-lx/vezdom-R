// @vitest-environment node
import type { LayerDependencies } from "./types";
import { globSync, readFileSync } from "node:fs";
import { posix } from "node:path";
import {
  createSourceFile,
  ScriptTarget,
  type Node,
  isJsxOpeningElement,
  isJsxSelfClosingElement,
  isJsxText,
  isJsxAttribute,
  isStringLiteral,
  preProcessFile,
} from "typescript";
import { expect, it } from "vitest";

// Only application composition can connect product code with development tools.
const dependencies: LayerDependencies = {
  shared: [],
  services: ["shared"],
  entities: ["shared", "services"],
  features: ["shared", "services", "entities"],
  components: ["shared", "features", "entities"],
  pages: ["shared", "features", "components", "entities"],
  mocks: ["shared", "services"],
};

// Only this standalone file of neutral control defaults is shared with the UI library.
const controlDefaults = "shared/config/tuning/controls";

it("keeps control defaults independent of the product", () => {
  const source = readFileSync(`src/${controlDefaults}.ts`, "utf8");
  expect(preProcessFile(source, true, true).importedFiles).toEqual([]);
});

it("keeps product layers independent of their consumers and development tools", () => {
  const violations: string[] = [];
  for (const path of globSync("**/*.{ts,tsx}", { cwd: "src" })) {
    const file = path.replaceAll("\\", "/");
    const layer = file.split("/")[0]!;
    if (file.includes("/tests/")) continue;
    const source = readFileSync("src/" + file, "utf8");
    for (const { fileName } of preProcessFile(source, true, true).importedFiles) {
      const target = fileName.startsWith(".")
        ? posix.join(posix.dirname(file), fileName)
        : fileName.replace(/^@\//, "");
      const destination = target.split("/")[0]!;
      const isUi = file.startsWith("shared/ui/");
      const local = fileName.startsWith(".") || fileName.startsWith("@/");
      const forbiddenLayer =
        local &&
        Object.hasOwn(dependencies, layer) &&
        destination !== layer &&
        !dependencies[layer]!.includes(destination);
      const coupledUI =
        isUi &&
        target !== controlDefaults &&
        /^(?:shared\/(?:config|i18n|navigation)(?:\/|$)|react-i18next$|i18next$|@tanstack\/react-query$)/.test(
          target,
        );
      const importsTooling = target.startsWith("shared/config/tooling/");
      const bypassesIndex =
        (!isUi && target.startsWith("shared/ui/")) ||
        (!file.startsWith("entities/session/") && target.startsWith("entities/session/"));
      if (forbiddenLayer || coupledUI || importsTooling || bypassesIndex)
        violations.push(file + " → " + fileName);
    }
  }
  expect(violations).toEqual([]);
});

it("keeps controls in shared/ui and literal captions out of JSX", () => {
  const violations: string[] = [];
  for (const file of globSync("**/*.tsx", { cwd: "src" })) {
    const path = file.replaceAll("\\", "/");
    if (path.includes("/tests/")) continue;
    const source = createSourceFile(file, readFileSync("src/" + file, "utf8"), ScriptTarget.Latest);
    function inspect(node: Node) {
      if (
        !path.startsWith("shared/ui/") &&
        (isJsxOpeningElement(node) || isJsxSelfClosingElement(node))
      ) {
        const tag = node.tagName.getText(source);
        if (["button", "a", "input", "textarea", "select", "dialog", "details"].includes(tag))
          violations.push(file + " → use the shared control for <" + tag + ">");
      }
      if (isJsxText(node) && /\p{L}/u.test(node.text))
        violations.push(file + " → " + node.text.trim());
      if (
        isJsxAttribute(node) &&
        node.initializer &&
        isStringLiteral(node.initializer) &&
        node.initializer.text &&
        /^(aria-label|alt|placeholder|title|label|legend|closeLabel)$/.test(
          node.name.getText(source),
        )
      )
        violations.push(file + " → " + node.getText(source));
      node.forEachChild(inspect);
    }
    inspect(source);
  }
  expect(violations).toEqual([]);
});
