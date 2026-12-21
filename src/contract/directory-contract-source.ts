import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ContractSource } from "./contract-source";

const MANIFEST_FILE = "manifest.json";
const DOCUMENT_FILE = "openapi.json";

export const directoryContractSource = (directory: string): ContractSource => ({
  read: async () => {
    const [manifest, document] = await Promise.all([
      readFile(join(directory, MANIFEST_FILE), "utf8"),
      readFile(join(directory, DOCUMENT_FILE)),
    ]);
    return { manifest, document };
  },
});
