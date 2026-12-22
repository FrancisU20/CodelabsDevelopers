import type { ContractBundle } from "../contract/contract-bundle";
import type { AdmissionRequest } from "./admission-request";
import { isLaterMajor, isLaterVersion } from "./api-version";
import type { ContractComparator } from "./contract-comparator";
import type { Finding } from "./finding";

const block = (rule: string, detail: string): Finding => ({ rule, detail, isBlocking: true });

const isAccepted = ({ candidate, decision }: AdmissionRequest): boolean =>
  decision !== null &&
  decision.contractSha256 === candidate.manifest.contract.sha256 &&
  decision.reason.trim() !== "" &&
  !Number.isNaN(Date.parse(decision.decidedAt));

export const checkCompatibility = async (
  request: AdmissionRequest,
  published: ContractBundle,
  comparator: ContractComparator,
): Promise<Finding[]> => {
  const { manifest, document } = request.candidate;
  if (manifest.contract.sha256 === published.manifest.contract.sha256) return [];
  const [version, publishedVersion] = [manifest.apiVersion, published.manifest.apiVersion];
  const incompatibilities = await comparator.findIncompatibilities(published.document, document);
  if (incompatibilities.length === 0) {
    return isLaterVersion(version, publishedVersion)
      ? []
      : [block("api-version", `The contract changed but ${version} does not follow ${publishedVersion}`)];
  }
  if (!isAccepted(request)) return incompatibilities.map((detail) => block("compatibility", detail));
  return isLaterMajor(version, publishedVersion)
    ? incompatibilities.map((detail) => ({ rule: "accepted-incompatibility", detail, isBlocking: false }))
    : [block("api-version", `An incompatible change requires a major version after ${publishedVersion}`)];
};
