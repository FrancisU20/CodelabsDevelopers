import type { JsonObject } from "../json-object";
import type { OpenApiExample } from "./openapi-example";
import type { OpenApiReference } from "./openapi-reference";

export type OpenApiContent = Readonly<
  Record<
    string,
    {
      readonly schema: JsonObject;
      readonly examples?: Readonly<Record<string, OpenApiExample | OpenApiReference>>;
    }
  >
>;
