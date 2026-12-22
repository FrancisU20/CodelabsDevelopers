import type { JsonObject } from "./json-object";
import type { ParameterLocation } from "./parameter-location";

export interface OperationParameter {
  readonly name: string;
  readonly location: ParameterLocation;
  readonly required: boolean;
  readonly description: string;
  readonly schema: JsonObject;
}
