import type { OpenApiDocument } from "../contract/openapi/openapi-document";

export interface ContractComparator {
  readonly findIncompatibilities: (published: OpenApiDocument, candidate: OpenApiDocument) => Promise<readonly string[]>;
}
