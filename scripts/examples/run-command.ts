import { execFile } from "node:child_process";
import type { CommandResult } from "./command-result";

const TIMEOUT_MS = 60_000;

export const runCommand = (
  [command, ...parameters]: readonly [string, ...string[]],
  environment: NodeJS.ProcessEnv = process.env,
): Promise<CommandResult> =>
  new Promise((resolve) => {
    execFile(command, parameters, { env: environment, timeout: TIMEOUT_MS }, (failure, stdout, stderr) =>
      resolve({ succeeded: failure === null, output: `${stdout}${stderr}` }),
    );
  });
