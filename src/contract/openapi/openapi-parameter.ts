import type { JsonObject } from "../json-object";
import type { ParameterLocation } from "../parameter-location";

export interface OpenApiParameter {
  readonly name: string;
  readonly in: ParameterLocation;
  readonly required?: boolean;
  readonly description?: string;
  readonly schema: JsonObject;
}
