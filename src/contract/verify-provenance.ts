import { createHash } from "node:crypto";
import type { ContractChannel } from "./contract-channel";
import { ContractError } from "./contract-error";
import type { ContractManifest } from "./contract-manifest";

const SUPPORTED_MANIFEST_VERSION = 1;

export const verifyProvenance = (
  manifest: ContractManifest,
  document: Uint8Array,
  expectedChannel: ContractChannel,
): void => {
  if (manifest.manifestVersion !== SUPPORTED_MANIFEST_VERSION) throw new ContractError("Unsupported manifest version");
  if (manifest.channel !== expectedChannel) {
    throw new ContractError(`Expected channel ${expectedChannel}, received ${manifest.channel}`);
  }
  if (manifest.channel === "production" && !Number.isInteger(manifest.activationSequence)) {
    throw new ContractError("A production contract requires an activation sequence");
  }
  const digest = createHash("sha256").update(document).digest("hex");
  if (manifest.contract.bytes !== document.byteLength || manifest.contract.sha256 !== digest) {
    throw new ContractError("The contract does not match its manifest");
  }
};
