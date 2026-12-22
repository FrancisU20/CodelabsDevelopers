import type { ContractRule } from "./contract-rule";
import { exampleConformance } from "./rules/example-conformance";
import { knownExtensions } from "./rules/known-extensions";
import { localReferences } from "./rules/local-references";
import { openapiStructure } from "./rules/openapi-structure";
import { operationResponses } from "./rules/operation-responses";
import { operationSecurity } from "./rules/operation-security";
import { privateData } from "./rules/private-data";
import { supportedContent } from "./rules/supported-content";
import { uniqueOperations } from "./rules/unique-operations";

export const CONTRACT_RULES: readonly ContractRule[] = [
  openapiStructure,
  localReferences,
  supportedContent,
  uniqueOperations,
  operationSecurity,
  operationResponses,
  exampleConformance,
  privateData,
  knownExtensions,
];
