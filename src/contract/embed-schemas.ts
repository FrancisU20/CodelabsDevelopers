import type { JsonObject } from "./json-object";
import type { OpenApiDocument } from "./openapi/openapi-document";

export const embedSchemas = (document: OpenApiDocument, schema: JsonObject): JsonObject => ({
  ...schema,
  components: { schemas: document.components?.schemas ?? {} },
});
