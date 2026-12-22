import type { JsonValue } from "./json-value";

export interface JsonObject {
  readonly [key: string]: JsonValue;
}
