import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ActivationManifest } from "./activation-manifest.ts";
import type { ContractRegistry } from "./contract-registry.ts";
import { createReleaseState } from "./create-release-state.ts";
import { findActivationTag } from "./find-activation-tag.ts";
import { type Activation, listActivations } from "./list-activations.ts";
import { needsPublication } from "./needs-publication.ts";
import type { ReleaseState } from "./release-state.ts";
import { verifyActivation } from "./verify-activation.ts";

interface PublicationRequest {
  readonly registry: ContractRegistry;
  readonly live: ReleaseState | null;
  readonly portalCommit: string;
  readonly directory: string;
}

export type PublicationAction = "publish" | "none";

const downloadCandidate = ({ registry, directory }: PublicationRequest, activation: Activation): ActivationManifest => {
  const candidate = join(directory, "candidate");
  registry.download(activation.tagName, candidate);
  const manifest = JSON.parse(readFileSync(join(candidate, "manifest.json"), "utf8")) as ActivationManifest;
  verifyActivation(manifest, activation, registry.readTagCommit(activation.tagName));
  return manifest;
};

export const resolvePublication = (request: PublicationRequest): PublicationAction => {
  const { registry, live, portalCommit, directory } = request;
  const activations = listActivations(registry.listReleases());
  const [latest] = activations;
  if (latest === undefined) return "none";
  const manifest = downloadCandidate(request, latest);
  if (!needsPublication(createReleaseState(manifest, portalCommit), live)) return "none";
  const references = { published: live?.activationSequence, restored: manifest.rollbackOf };
  Object.entries(references).forEach(([name, sequence]) => {
    if (sequence !== undefined) registry.download(findActivationTag(activations, sequence), join(directory, name));
  });
  return "publish";
};
