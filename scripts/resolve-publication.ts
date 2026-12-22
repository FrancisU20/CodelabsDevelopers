import { existsSync, readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { githubContractRegistry } from "./publication/github-contract-registry.ts";
import type { ReleaseState } from "./publication/release-state.ts";
import { resolvePublication } from "./publication/resolve-publication.ts";

const { values } = parseArgs({
  options: {
    repository: { type: "string", default: "FrancisU20/CodelabsElectronicInvoicing" },
    commit: { type: "string", default: "" },
    live: { type: "string", default: "live-release.json" },
    directory: { type: "string", default: "contract-release" },
  },
});

const action = resolvePublication({
  registry: githubContractRegistry(values.repository),
  live: existsSync(values.live) ? (JSON.parse(readFileSync(values.live, "utf8")) as ReleaseState) : null,
  portalCommit: values.commit,
  directory: values.directory,
});

process.stdout.write(`action=${action}\n`);
