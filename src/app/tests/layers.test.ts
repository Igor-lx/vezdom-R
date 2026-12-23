// @vitest-environment node
import { globSync, readFileSync } from "node:fs";
import { posix } from "node:path";
import { preProcessFile } from "typescript";
import { expect, it } from "vitest";

// Only application composition can connect product code with development tools.
const dependencies: Record<string, string[]> = {
  shared: [],
  services: ["shared"],
  features: ["shared", "services"],
  components: ["shared", "features"],
  pages: ["shared", "features", "components"],
  mocks: ["shared", "services"],
};

it("keeps product layers independent of their consumers and development tools", () => {
  const violations: string[] = [];
  for (const path of globSync("**/*.{ts,tsx}", { cwd: "src" })) {
    const file = path.replaceAll("\\", "/");
    const layer = file.split("/")[0]!;
    if (!Object.hasOwn(dependencies, layer) || file.includes("/tests/")) continue;
    const source = readFileSync("src/" + file, "utf8");
    for (const { fileName } of preProcessFile(source, true, true).importedFiles) {
      const target = fileName.startsWith(".")
        ? posix.join(posix.dirname(file), fileName)
        : fileName.replace(/^@\//, "");
      const destination = target.split("/")[0]!;
      const isUi = file.startsWith("shared/ui/");
      const local = fileName.startsWith(".") || fileName.startsWith("@/");
      const forbiddenLayer =
        local && destination !== layer && !dependencies[layer]!.includes(destination);
      const coupledUI =
        isUi &&
        /^(?:shared\/(?:config|i18n)(?:\/|$)|react-i18next$|i18next$|@tanstack\/react-query$)/.test(
          target,
        );
      const bypassesIndex = !isUi && target.startsWith("shared/ui/");
      if (forbiddenLayer || coupledUI || bypassesIndex) violations.push(file + " → " + fileName);
    }
  }
  expect(violations).toEqual([]);
});
