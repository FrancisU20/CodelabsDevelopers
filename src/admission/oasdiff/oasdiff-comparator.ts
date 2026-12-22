import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import type { ContractComparator } from "../contract-comparator";
import type { OasdiffChange } from "./oasdiff-change";

const run = promisify(execFile);
const MAX_OUTPUT_BYTES = 32 * 1024 * 1024;
const TIMEOUT_MS = 30_000;

const describeChange = ({ id, text, operation = "", path = "" }: OasdiffChange): string =>
  `${`${operation} ${path}`.trim() || "contract"}: ${text} (${id})`;

const compare = async (executable: string, severities: string, files: readonly string[]): Promise<OasdiffChange[]> => {
  const options = ["--format", "json", "--severity-levels", severities, "--allow-external-refs=false"];
  const { stdout } = await run(executable, ["breaking", ...files, ...options], {
    env: { NODE_ENV: process.env.NODE_ENV, OASDIFF_NO_TELEMETRY: "1" },
    maxBuffer: MAX_OUTPUT_BYTES,
    timeout: TIMEOUT_MS,
  });
  return stdout.trim() === "" ? [] : (JSON.parse(stdout) as OasdiffChange[]);
};

export const oasdiffComparator = (executable: string, severities: string): ContractComparator => ({
  findIncompatibilities: async (published, candidate) => {
    const directory = await mkdtemp(join(tmpdir(), "codelabs-developers-compare-"));
    const files = [join(directory, "published.json"), join(directory, "candidate.json")];
    try {
      await Promise.all([published, candidate].map((spec, index) => writeFile(files[index] ?? "", JSON.stringify(spec))));
      const changes = await compare(executable, severities, files);
      return [...new Set(changes.map(describeChange))];
    } finally {
      await rm(directory, { recursive: true });
    }
  },
});
