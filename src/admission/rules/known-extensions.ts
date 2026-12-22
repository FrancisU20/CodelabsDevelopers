import type { JsonValue } from "../../contract/json-value";
import type { ContractRule } from "../contract-rule";
import { listContractNodes } from "../../contract/list-contract-nodes";

const PREFIX = "x-codelabs-";
const KNOWN = new Set(["availability", "scenarios", "idempotency", "retry"].map((name) => `${PREFIX}${name}`));

export const knownExtensions: ContractRule = {
  id: "known-extensions",
  isBlocking: false,
  inspect: ({ document }) =>
    listContractNodes(document as unknown as JsonValue)
      .filter(({ key }) => key.startsWith(PREFIX) && !KNOWN.has(key))
      .map(({ location }) => `${location} is not supported by the portal`),
};
