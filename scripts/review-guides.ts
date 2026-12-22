import { readFile, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import type { ContractChannel } from "@/contract/contract-channel";
import { directoryContractSource } from "@/contract/directory-contract-source";
import { loadContract } from "@/contract/load-contract";
import type { GuideFingerprints } from "@/editorial/guide-fingerprints";
import { readGuides } from "@/editorial/read-guides";
import { reviewGuides } from "@/editorial/review-guides";

const GUIDES = "content/invoicing";
const FINGERPRINTS = "content/contract-fingerprints.json";
const INDENT = 2;

const { values } = parseArgs({
  options: {
    candidate: { type: "string", default: "contract/provisional" },
    channel: { type: "string", default: "provisional" },
    accept: { type: "boolean", default: false },
  },
});

const [guides, { document }, recorded] = await Promise.all([
  readGuides(GUIDES),
  loadContract(directoryContractSource(values.candidate), values.channel as ContractChannel),
  readFile(FINGERPRINTS, "utf8").then((text) => JSON.parse(text) as GuideFingerprints),
]);
const { missing, outdated, fingerprints } = reviewGuides(guides, document, recorded);
const canAccept = values.accept && missing.length === 0;

if (canAccept) await writeFile(FINGERPRINTS, `${JSON.stringify(fingerprints, null, INDENT)}\n`);

process.stdout.write(
  [
    ...missing.map((entry) => `BLOCKED missing reference in ${entry}`),
    ...(canAccept ? [] : outdated.map((entry) => `REVIEW ${entry}`)),
    missing.length === 0 ? "Every guide reference exists" : "Guides rejected",
    "",
  ].join("\n"),
);
process.exitCode = missing.length === 0 ? 0 : 1;
