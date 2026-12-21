import type { ContractFiles } from "./contract-files";

export interface ContractSource {
  readonly read: () => Promise<ContractFiles>;
}
