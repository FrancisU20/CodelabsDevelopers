import { embedSchemas } from "./embed-schemas";
import type { NamedExample } from "./named-example";
import type { OpenApiContent } from "./openapi/openapi-content";
import type { OpenApiDocument } from "./openapi/openapi-document";
import { resolveReference } from "./openapi/resolve-reference";
import type { OperationBody } from "./operation-body";

export const readBody = (document: OpenApiDocument, content: OpenApiContent | undefined): OperationBody | null => {
  const [entry] = Object.entries(content ?? {});
  if (entry === undefined) return null;
  const [mediaType, { schema, examples = {} }] = entry;
  const readExample = ([name, node]: [string, (typeof examples)[string]]): NamedExample => {
    const example = resolveReference(document, node);
    return { name, title: example.summary ?? name, value: example.value };
  };
  return {
    mediaType,
    schema: embedSchemas(document, schema),
    examples: Object.entries(examples).map(readExample),
  };
};
