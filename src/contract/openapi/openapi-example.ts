import type { JsonValue } from "../json-value";

export interface OpenApiExample {
  readonly summary?: string;
  readonly value: JsonValue;
}
