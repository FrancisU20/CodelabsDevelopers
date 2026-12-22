import type { ContractChannel } from "./contract-channel";

export interface ContractManifest {
  readonly manifestVersion: number;
  readonly channel: ContractChannel;
  readonly apiVersion: string;
  readonly activationSequence?: number;
  readonly activationKind?: "release" | "rollback";
  readonly rollbackOf?: number;
  readonly backend: { readonly repository: string; readonly ref: string; readonly commit: string };
  readonly contract: { readonly file: string; readonly sha256: string; readonly bytes: number };
}
