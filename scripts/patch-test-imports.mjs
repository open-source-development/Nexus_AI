import { readdirSync, readFileSync, writeFileSync } from "node:fs";

for (const file of readdirSync("tests")) {
  if (!file.endsWith(".test.ts")) continue;
  const path = `tests/${file}`;
  const source = readFileSync(path, "utf8");
  writeFileSync(path, source.replaceAll('from "vitest"', 'from "@jest/globals"'), "utf8");
  console.log(`patched ${path}`);
}
