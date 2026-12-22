import type { ContractBundle } from "../contract/contract-bundle";
import type { BreakingDecision } from "./breaking-decision";

export interface AdmissionRequest {
  readonly candidate: ContractBundle;
  readonly published: ContractBundle | null;
  readonly restored: ContractBundle | null;
  readonly decision: BreakingDecision | null;
}
