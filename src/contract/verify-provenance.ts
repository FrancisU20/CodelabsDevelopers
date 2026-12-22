import { createHash } from "node:crypto";
import type { ContractChannel } from "./contract-channel";
import { ContractError } from "./contract-error";
import type { ContractManifest } from "./contract-manifest";

const SUPPORTED_MANIFEST_VERSION = 1;
const BACKEND_REPOSITORY = "FrancisU20/CodelabsElectronicInvoicing";
const COMMIT = /^[0-9a-f]{40}$/;
const CHANNEL_REFS: Readonly<Record<ContractChannel, string>> = {
  provisional: "refs/heads/dev",
  preview: "refs/heads/dev",
  production: "refs/heads/master",
};

const verifyOrigin = ({ backend, channel }: ContractManifest): void => {
  const isExpected = backend.repository === BACKEND_REPOSITORY && backend.ref === CHANNEL_REFS[channel];
  if (!isExpected || !COMMIT.test(backend.commit)) throw new ContractError("The contract comes from an unexpected origin");
};

export const verifyProvenance = (
  manifest: ContractManifest,
  document: Uint8Array,
  expectedChannel: ContractChannel,
): void => {
  if (manifest.manifestVersion !== SUPPORTED_MANIFEST_VERSION) throw new ContractError("Unsupported manifest version");
  if (manifest.channel !== expectedChannel) {
    throw new ContractError(`Expected channel ${expectedChannel}, received ${manifest.channel}`);
  }
  verifyOrigin(manifest);
  if (manifest.channel === "production" && !Number.isInteger(manifest.activationSequence)) {
    throw new ContractError("A production contract requires an activation sequence");
  }
  const digest = createHash("sha256").update(document).digest("hex");
  if (manifest.contract.bytes !== document.byteLength || manifest.contract.sha256 !== digest) {
    throw new ContractError("The contract does not match its manifest");
  }
};
