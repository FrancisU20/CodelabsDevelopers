import type { ActivationManifest } from "./activation-manifest.ts";
import type { Activation } from "./list-activations.ts";

const PRODUCTION = "production";

export const verifyActivation = (manifest: ActivationManifest, { sequence }: Activation, tagCommit: string): void => {
  if (manifest.channel !== PRODUCTION) throw new Error(`The ${manifest.channel} channel cannot be published`);
  if (manifest.activationSequence !== sequence) throw new Error("The release tag and its manifest name different activations");
  if (manifest.backend.commit !== tagCommit) throw new Error("The release tag points to another backend commit");
};
