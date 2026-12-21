import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { applyPolicy } from "./content-security-policy.ts";

const OUTPUT_DIRECTORY = "out";

readdirSync(OUTPUT_DIRECTORY, { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".html"))
  .map((file) => join(OUTPUT_DIRECTORY, file))
  .forEach((path) => writeFileSync(path, applyPolicy(readFileSync(path, "utf8"))));
