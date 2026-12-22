import type { ReleaseState } from "./release-state.ts";

export const needsPublication = (candidate: ReleaseState, live: ReleaseState | null): boolean => {
  if (live === null) return true;
  if (candidate.activationSequence < live.activationSequence) {
    throw new Error(`Activation ${candidate.activationSequence} is older than the live ${live.activationSequence}`);
  }
  const isSameActivation = candidate.activationSequence === live.activationSequence;
  if (isSameActivation && candidate.contractSha256 !== live.contractSha256) {
    throw new Error(`Activation ${live.activationSequence} is live with different content`);
  }
  return !isSameActivation || candidate.portalCommit !== live.portalCommit;
};
