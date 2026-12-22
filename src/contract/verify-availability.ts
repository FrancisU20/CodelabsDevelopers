import type { ContractChannel } from "./contract-channel";
import { ContractError } from "./contract-error";
import type { JsonValue } from "./json-value";
import { listContractNodes } from "./list-contract-nodes";
import type { OpenApiDocument } from "./openapi/openapi-document";
import type { PublicOperation } from "./public-operation";

const AVAILABILITY = "x-codelabs-availability";

export const verifyAvailability = (
  document: OpenApiDocument,
  operations: readonly PublicOperation[],
  channel: ContractChannel,
): void => {
  const allowed: readonly JsonValue[] = channel === "production" ? ["released"] : ["released", "preview"];
  const rejectedOperations = operations.filter(({ availability }) => !allowed.includes(availability)).map(({ id }) => id);
  const rejectedNodes = listContractNodes(document as unknown as JsonValue)
    .filter(({ key, value }) => key === AVAILABILITY && !allowed.includes(value))
    .map(({ location }) => location);
  const rejected = [...rejectedOperations, ...rejectedNodes];
  if (rejected.length > 0) throw new ContractError(`Content not allowed in ${channel}: ${rejected.join(", ")}`);
};
