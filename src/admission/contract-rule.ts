import type { ContractBundle } from "../contract/contract-bundle";

export interface ContractRule {
  readonly id: string;
  readonly isBlocking: boolean;
  readonly inspect: (candidate: ContractBundle) => readonly string[] | Promise<readonly string[]>;
}
