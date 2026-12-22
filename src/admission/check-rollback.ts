import type { ContractBundle } from "../contract/contract-bundle";
import type { Finding } from "./finding";

export const checkRollback = ({ manifest }: ContractBundle, restored: ContractBundle | null): Finding[] => {
  const isExactCopy =
    restored !== null &&
    restored.manifest.activationSequence === manifest.rollbackOf &&
    restored.manifest.contract.sha256 === manifest.contract.sha256;
  if (isExactCopy) return [];
  return [
    {
      rule: "rollback",
      detail: `The contract is not an exact copy of activation ${manifest.rollbackOf ?? "unknown"}`,
      isBlocking: true,
    },
  ];
};
