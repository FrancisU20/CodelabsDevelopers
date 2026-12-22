import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  ADDED_ERROR_TITLE,
  ADDED_FIELD,
  ADDED_HEADER,
  ADDED_OPERATION,
  createContractFiles,
  createExtendedDocument,
} from "../tests/support/contract-fixture.ts";

const REFERENCE = "out/invoicing/referencia";
const ADDED_PATH = "/v1/service-notice";

const EXPECTATIONS: readonly (readonly [name: string, file: string, text: string])[] = [
  ["field in reference", `${REFERENCE}/facturas/create-invoice.html`, ADDED_FIELD],
  ["operation in navigation", "out/invoicing.html", "get-service-notice"],
  ["operation in reference", `${REFERENCE}/emisores/get-service-notice.html`, ADDED_PATH],
  ["response header in reference", `${REFERENCE}/emisores/get-service-notice.html`, ADDED_HEADER],
  ["error in reference", `${REFERENCE}/emisores/get-service-notice.html`, ADDED_ERROR_TITLE],
  ["deprecation in reference", `${REFERENCE}/emisores/get-service-notice.html`, "Obsoleta"],
  ["operation in code example", `${REFERENCE}/emisores/get-service-notice.html`, "--request GET"],
  ["field in search", "out/invoicing/search.json", ADDED_FIELD],
  ["operation in search", "out/invoicing/search.json", "get-service-notice"],
  ["operation in Postman", "out/invoicing/postman.json", ADDED_PATH],
  ["operation in OpenAPI", "out/invoicing/openapi.json", ADDED_OPERATION],
];

const directory = mkdtempSync(join(tmpdir(), "codelabs-developers-contract-"));
const { manifest, document } = createContractFiles(createExtendedDocument());

try {
  writeFileSync(join(directory, "manifest.json"), manifest);
  writeFileSync(join(directory, "openapi.json"), document);
  execFileSync("npm", ["run", "build"], { stdio: "inherit", env: { ...process.env, CONTRACT_DIRECTORY: directory } });
  const missing = EXPECTATIONS.filter(([, file, text]) => !readFileSync(file, "utf8").includes(text));
  if (missing.length > 0) throw new Error(`Not propagated: ${missing.map(([name]) => name).join(", ")}`);
  process.stdout.write(`Propagated: ${EXPECTATIONS.map(([name]) => name).join(", ")}\n`);
} finally {
  rmSync(directory, { recursive: true });
}
