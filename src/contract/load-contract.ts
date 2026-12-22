import type { ContractBundle } from "./contract-bundle";
import type { ContractChannel } from "./contract-channel";
import { ContractError } from "./contract-error";
import type { ContractManifest } from "./contract-manifest";
import type { ContractSource } from "./contract-source";
import type { OpenApiDocument } from "./openapi/openapi-document";
import { orderPaths } from "./order-paths";
import { readOperations } from "./read-operations";
import { verifyAvailability } from "./verify-availability";
import { verifyProvenance } from "./verify-provenance";
import { verifyScenarios } from "./verify-scenarios";

const SUPPORTED_OPENAPI = "3.1.";

export const loadContract = async (
  source: ContractSource,
  expectedChannel: ContractChannel,
): Promise<ContractBundle> => {
  const files = await source.read();
  const manifest = JSON.parse(files.manifest) as ContractManifest;
  verifyProvenance(manifest, files.document, expectedChannel);
  const document = orderPaths(JSON.parse(new TextDecoder().decode(files.document)) as OpenApiDocument);
  if (!document.openapi.startsWith(SUPPORTED_OPENAPI)) throw new ContractError(`Unsupported OpenAPI ${document.openapi}`);
  if (document.info.version !== manifest.apiVersion) throw new ContractError("The API version differs from the manifest");
  const operations = readOperations(document);
  verifyAvailability(document, operations, manifest.channel);
  verifyScenarios(operations);
  return { manifest, document, operations };
};
