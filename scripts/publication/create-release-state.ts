import type { ActivationManifest } from "./activation-manifest.ts";
import type { ReleaseState } from "./release-state.ts";

export const createReleaseState = (
  { activationSequence, apiVersion, contract }: ActivationManifest,
  portalCommit: string,
): ReleaseState => ({ portalCommit, activationSequence, contractSha256: contract.sha256, apiVersion });
