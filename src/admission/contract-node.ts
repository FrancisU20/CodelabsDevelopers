import type { JsonValue } from "../contract/json-value";

export interface ContractNode {
  readonly location: string;
  readonly key: string;
  readonly value: JsonValue;
}
