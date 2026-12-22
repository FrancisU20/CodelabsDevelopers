import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import type { ActivationManifest } from "./publication/activation-manifest.ts";
import { createReleaseState } from "./publication/create-release-state.ts";

const { values } = parseArgs({
  options: {
    manifest: { type: "string", default: "contract-release/candidate/manifest.json" },
    commit: { type: "string", default: "" },
  },
});

const manifest = JSON.parse(readFileSync(values.manifest, "utf8")) as ActivationManifest;

process.stdout.write(`${JSON.stringify(createReleaseState(manifest, values.commit))}\n`);
