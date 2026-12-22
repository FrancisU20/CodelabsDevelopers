import type { ContractRelease } from "./contract-release.ts";

export interface ContractRegistry {
  readonly listReleases: () => ContractRelease[];
  readonly readTagCommit: (tagName: string) => string;
  readonly download: (tagName: string, directory: string) => void;
}
