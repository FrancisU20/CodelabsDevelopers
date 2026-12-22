import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { PublicOperation } from "@/contract/public-operation";
import type { CodeGenerator } from "@/generation/code/code-generator";
import { createHttpRequest } from "@/request/create-http-request";
import { createRequestDraft } from "@/request/create-request-draft";
import { listVariables } from "@/request/list-variables";
import type { ExampleWorkspace } from "./example-workspace";
import { EXAMPLE_RUNTIMES } from "./example-runtimes";
import { findDifferences } from "./find-differences";
import { runCommand } from "./run-command";
import { REJECTED } from "./start-local-api";

const ACCEPTED = "accepted";
const REJECTION = /401[\s\S]*Unauthorized|Unauthorized[\s\S]*401/;

const checkExample = async (
  { directory, api }: ExampleWorkspace,
  { id, generate }: CodeGenerator,
  operation: PublicOperation,
  outcome: string,
): Promise<string[]> => {
  const runtime = EXAMPLE_RUNTIMES[id];
  if (runtime === undefined) return [`${id}: runtime not declared`];
  const run = `${outcome}/${id}-${operation.id}`;
  const request = createHttpRequest(operation, createRequestDraft(operation));
  const variables = Object.fromEntries(listVariables(request).map((name) => [name, `value-${name.toLowerCase()}`]));
  const values = { ...variables, BASE_URL: `${api.url}/${run}` };
  const file = join(directory, run, runtime.file);
  await mkdir(join(directory, run), { recursive: true });
  await writeFile(file, generate(request));
  const { succeeded, output } = await runCommand([...runtime.run, file], { ...process.env, ...values });
  const differences = findDifferences(request, api.received.get(run), values);
  const answered = outcome === REJECTED ? !succeeded && REJECTION.test(output) : succeeded;
  return [
    ...differences.map((difference) => `${run}: different ${difference}`),
    ...(answered ? [] : [`${run}: unexpected result\n${output}`]),
  ];
};

export const checkLanguage = async (
  workspace: ExampleWorkspace,
  generator: CodeGenerator,
  operations: readonly PublicOperation[],
): Promise<string[]> => {
  const runs = [
    ...operations.map((operation) => ({ operation, outcome: ACCEPTED })),
    ...operations.slice(0, 1).map((operation) => ({ operation, outcome: REJECTED })),
  ];
  return runs.reduce<Promise<string[]>>(
    async (previous, { operation, outcome }) => [
      ...(await previous),
      ...(await checkExample(workspace, generator, operation, outcome)),
    ],
    Promise.resolve([]),
  );
};
