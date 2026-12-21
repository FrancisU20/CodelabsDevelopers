import type { ContractManifest } from "./contract-manifest";
import type { OpenApiDocument } from "./openapi/openapi-document";
import type { PublicOperation } from "./public-operation";

export interface ContractBundle {
  readonly manifest: ContractManifest;
  readonly document: OpenApiDocument;
  readonly operations: readonly PublicOperation[];
}
