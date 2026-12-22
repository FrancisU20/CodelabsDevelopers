import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { admitContract } from "@/admission/admit-contract";
import type { BreakingDecision } from "@/admission/breaking-decision";
import type { Finding } from "@/admission/finding";
import { oasdiffComparator } from "@/admission/oasdiff/oasdiff-comparator";
import type { ContractChannel } from "@/contract/contract-channel";
import { directoryContractSource } from "@/contract/directory-contract-source";
import { loadContract } from "@/contract/load-contract";

const OASDIFF = process.env.OASDIFF_EXECUTABLE ?? join(process.cwd(), ".tools/oasdiff/oasdiff");
const SEVERITIES = join(process.cwd(), "contract/incompatible-changes.txt");

const { values } = parseArgs({
  options: {
    candidate: { type: "string", default: "contract/provisional" },
    channel: { type: "string", default: "provisional" },
    published: { type: "string" },
    restored: { type: "string" },
    decision: { type: "string" },
  },
});

const channel = values.channel as ContractChannel;

const load = async (directory: string | undefined) =>
  directory === undefined ? null : loadContract(directoryContractSource(directory), channel);

const readDecision = async (file: string | undefined) =>
  file === undefined ? null : (JSON.parse(await readFile(file, "utf8")) as BreakingDecision);

const describe = ({ rule, detail, isBlocking }: Finding): string =>
  `${isBlocking ? "BLOCKED" : "NOTICE"} ${rule}: ${detail}`;

const [candidate, published, restored, decision] = await Promise.all([
  loadContract(directoryContractSource(values.candidate), channel),
  load(values.published),
  load(values.restored),
  readDecision(values.decision),
]);
const findings = await admitContract(
  { candidate, published, restored, decision },
  oasdiffComparator(OASDIFF, SEVERITIES),
);
const isAdmitted = !findings.some(({ isBlocking }) => isBlocking);

process.stdout.write([...findings.map(describe), isAdmitted ? "Contract admitted" : "Contract rejected", ""].join("\n"));
process.exitCode = isAdmitted ? 0 : 1;
