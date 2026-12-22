import { readFileSync } from "node:fs";

const SOURCE = new URL("../edge/clean-url.js", import.meta.url);
const HOST_MARK = "__CANONICAL_HOST__";

export const readCleanUrlCode = (domainName: string): string =>
  readFileSync(SOURCE, "utf8").replace(HOST_MARK, domainName);
