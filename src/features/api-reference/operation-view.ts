import type { PublicOperation } from "@/contract/public-operation";

export interface OperationView {
  readonly operation: PublicOperation;
  readonly operationUrls: Readonly<Record<string, string>>;
}
