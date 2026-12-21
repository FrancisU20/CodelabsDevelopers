import type { ContractChannel } from "./contract-channel";

export interface ContractManifest {
  readonly manifestVersion: number;
  readonly channel: ContractChannel;
  readonly apiVersion: string;
  readonly activationSequence?: number;
  readonly contract: { readonly file: string; readonly sha256: string; readonly bytes: number };
}
