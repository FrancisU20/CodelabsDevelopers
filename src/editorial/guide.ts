import type { ContractReference } from "./contract-reference";

export interface Guide {
  readonly name: string;
  readonly references: readonly ContractReference[];
}
