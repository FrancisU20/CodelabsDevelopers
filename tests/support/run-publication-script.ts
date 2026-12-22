import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join, resolve } from "node:path";

interface ScriptRun {
  readonly script: string;
  readonly commands: Readonly<Record<string, string>>;
  readonly files?: Readonly<Record<string, string>>;
  readonly env?: Readonly<Record<string, string>>;
  readonly parameters?: readonly string[];
}

export const runPublicationScript = ({ script, commands, files = {}, env = {}, parameters = [] }: ScriptRun) => {
  const directory = mkdtempSync(join(tmpdir(), "publication-script-"));
  const commandDirectory = join(directory, "commands");
  mkdirSync(commandDirectory);
  Object.entries(files).forEach(([file, content]) => {
    mkdirSync(dirname(join(directory, file)), { recursive: true });
    writeFileSync(join(directory, file), content);
  });
  Object.entries(commands).forEach(([name, body]) => {
    writeFileSync(join(commandDirectory, name), `#!/usr/bin/env bash\n${body}\n`);
    chmodSync(join(commandDirectory, name), 0o755);
  });
  const { status, stdout } = spawnSync(resolve("scripts/publication", script), parameters, {
    cwd: directory,
    encoding: "utf8",
    env: {
      ...process.env,
      PATH: [commandDirectory, process.env.PATH].join(delimiter),
      SITE_URL: "https://portal.example.com",
      GITHUB_REPOSITORY: "example/portal",
      ...env,
    },
  });
  const hasLiveRelease = existsSync(join(directory, "live-release.json"));
  rmSync(directory, { recursive: true });
  return { status, stdout, hasLiveRelease };
};
