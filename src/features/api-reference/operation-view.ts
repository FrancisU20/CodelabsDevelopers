import type { PublicOperation } from "@/contract/public-operation";
import type { GuideLink } from "./guide-link";

export interface OperationView {
  readonly operation: PublicOperation;
  readonly operationUrls: Readonly<Record<string, string>>;
  readonly guides: readonly GuideLink[];
}
