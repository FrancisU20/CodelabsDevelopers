import type { JsonValue } from "../contract/json-value";
import type { ContractNode } from "./contract-node";

const ROOT = "#";

export const listContractNodes = (value: JsonValue, location = ROOT, key = ""): ContractNode[] => {
  const node = { location, key, value };
  if (value === null || typeof value !== "object") return [node];
  const children = Object.entries(value).flatMap(([name, child]) =>
    listContractNodes(child as JsonValue, `${location}/${name.replaceAll("~", "~0").replaceAll("/", "~1")}`, name),
  );
  return [node, ...children];
};
