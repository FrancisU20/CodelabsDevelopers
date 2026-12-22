import type { JsonObject } from "./json-object";
import type { NamedExample } from "./named-example";

export interface OperationBody {
  readonly mediaType: string;
  readonly schema: JsonObject;
  readonly examples: readonly NamedExample[];
}
