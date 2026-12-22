import type { ContractBundle } from "../contract/contract-bundle";
import type { Finding } from "./finding";

const reject = (detail: string): Finding[] => [{ rule: "activation-order", detail, isBlocking: true }];

export const checkActivation = ({ manifest }: ContractBundle, published: ContractBundle): Finding[] => {
  const sequence = manifest.activationSequence ?? 0;
  const current = published.manifest.activationSequence ?? 0;
  if (sequence < current) return reject(`Activation ${sequence} is older than the published ${current}`);
  if (sequence === current && manifest.contract.sha256 !== published.manifest.contract.sha256) {
    return reject(`Activation ${sequence} was already published with different content`);
  }
  return [];
};
