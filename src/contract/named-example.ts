import type { JsonValue } from "./json-value";

export interface NamedExample {
  readonly name: string;
  readonly title: string;
  readonly value: JsonValue;
}
