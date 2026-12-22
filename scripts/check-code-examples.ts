import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { contract } from "@/composition/contract";
import { CODE_GENERATORS } from "@/generation/code/code-generators";
import { checkLanguage } from "./examples/check-language";
import { EXAMPLE_RUNTIMES } from "./examples/example-runtimes";
import { runCommand } from "./examples/run-command";
import { startLocalApi } from "./examples/start-local-api";

const directory = await mkdtemp(join(tmpdir(), "code-examples-"));
const api = await startLocalApi();

const reports = await Promise.all(
  CODE_GENERATORS.map(async (generator) => {
    const probe = EXAMPLE_RUNTIMES[generator.id]?.probe;
    if (probe === undefined || !(await runCommand(probe)).succeeded) {
      return { failures: [], line: `SKIPPED ${generator.label}: runtime not available` };
    }
    const failures = await checkLanguage({ directory, api }, generator, contract.operations);
    return { failures, line: `${failures.length === 0 ? "PASSED" : "FAILED"} ${generator.label}` };
  }),
);

api.close();
await rm(directory, { recursive: true });

const failures = reports.flatMap((report) => report.failures);
process.stdout.write(`${[...reports.map(({ line }) => line), ...failures].join("\n")}\n`);
process.exitCode = failures.length === 0 ? 0 : 1;
