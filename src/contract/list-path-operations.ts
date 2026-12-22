import { HTTP_METHODS } from "./http-method";
import type { OpenApiDocument } from "./openapi/openapi-document";
import type { OpenApiOperation } from "./openapi/openapi-operation";

export const listPathOperations = (item: OpenApiDocument["paths"][string]): OpenApiOperation[] =>
  HTTP_METHODS.flatMap((method) => item[method] ?? []);
