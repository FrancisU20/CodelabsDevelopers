import type { HttpMethod } from "../http-method";
import type { JsonObject } from "../json-object";
import type { OpenApiOperation } from "./openapi-operation";
import type { OpenApiSecurityScheme } from "./openapi-security-scheme";

export interface OpenApiDocument {
  readonly openapi: string;
  readonly info: { readonly title: string; readonly version: string };
  readonly tags?: readonly { readonly name: string; readonly "x-displayName"?: string }[];
  readonly paths: Readonly<Record<string, Partial<Readonly<Record<HttpMethod, OpenApiOperation>>>>>;
  readonly components?: {
    readonly schemas?: JsonObject;
    readonly securitySchemes?: Readonly<Record<string, OpenApiSecurityScheme>>;
  };
}
