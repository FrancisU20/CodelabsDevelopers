import type { JsonValue } from "../../contract/json-value";
import type { ContractRule } from "../contract-rule";
import { listContractNodes } from "../../contract/list-contract-nodes";

const LOCAL_PREFIX = "#/";

export const localReferences: ContractRule = {
  id: "local-references",
  isBlocking: true,
  inspect: ({ document }) =>
    listContractNodes(document as unknown as JsonValue)
      .filter(({ key, value }) => key === "$ref" && typeof value === "string" && !value.startsWith(LOCAL_PREFIX))
      .map(({ location }) => `${location} points outside the contract`),
};
