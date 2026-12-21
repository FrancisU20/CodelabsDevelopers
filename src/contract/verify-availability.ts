import type { ContractChannel } from "./contract-channel";
import { ContractError } from "./contract-error";
import type { PublicOperation } from "./public-operation";

export const verifyAvailability = (operations: readonly PublicOperation[], channel: ContractChannel): void => {
  const allowed = channel === "production" ? ["released"] : ["released", "preview"];
  const rejected = operations.filter(({ availability }) => !allowed.includes(availability)).map(({ id }) => id);
  if (rejected.length > 0) throw new ContractError(`Operations not allowed in ${channel}: ${rejected.join(", ")}`);
};
