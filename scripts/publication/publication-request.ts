import type { ContractRegistry } from "./contract-registry.ts";
import type { ReleaseState } from "./release-state.ts";

export interface PublicationRequest {
  readonly registry: ContractRegistry;
  readonly live: ReleaseState | null;
  readonly portalCommit: string;
  readonly directory: string;
}
