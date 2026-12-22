import { completeScenarios } from "./complete-scenarios";
import { embedSchemas } from "./embed-schemas";
import { HTTP_METHODS, type HttpMethod } from "./http-method";
import type { OpenApiDocument } from "./openapi/openapi-document";
import type { OpenApiHeader } from "./openapi/openapi-header";
import type { OpenApiOperation } from "./openapi/openapi-operation";
import type { OpenApiParameter } from "./openapi/openapi-parameter";
import type { OpenApiRequestBody } from "./openapi/openapi-request-body";
import type { OpenApiResponse } from "./openapi/openapi-response";
import { resolveReference } from "./openapi/resolve-reference";
import type { OperationParameter } from "./operation-parameter";
import type { OperationResponse } from "./operation-response";
import type { PublicOperation } from "./public-operation";
import { readBody } from "./read-body";
import type { ResponseHeader } from "./response-header";

const UNTAGGED = "general";

const readTag = (document: OpenApiDocument, [name]: readonly string[]): string =>
  document.tags?.find((tag) => tag.name === name)?.["x-displayName"] ?? name ?? UNTAGGED;

const readParameters = (document: OpenApiDocument, operation: OpenApiOperation): OperationParameter[] =>
  (operation.parameters ?? [])
    .map((node) => resolveReference<OpenApiParameter>(document, node))
    .map(({ name, in: location, required = false, description = "", schema }) => ({
      name,
      location,
      required,
      description,
      schema: embedSchemas(document, schema),
    }));

const readHeaders = (document: OpenApiDocument, headers: OpenApiResponse["headers"]): ResponseHeader[] =>
  Object.entries(headers ?? {}).map(([name, node]) => ({
    name,
    description: resolveReference<OpenApiHeader>(document, node).description ?? "",
  }));

const readResponses = (document: OpenApiDocument, operation: OpenApiOperation): OperationResponse[] =>
  Object.entries(operation.responses).map(([status, node]) => {
    const { description, headers, content } = resolveReference<OpenApiResponse>(document, node);
    return {
      status: Number(status),
      description,
      headers: readHeaders(document, headers),
      body: readBody(document, content),
    };
  });

const readRequestBody = (document: OpenApiDocument, operation: OpenApiOperation) => {
  if (operation.requestBody === undefined) return null;
  return readBody(document, resolveReference<OpenApiRequestBody>(document, operation.requestBody).content);
};

const readOperation = (
  document: OpenApiDocument,
  path: string,
  method: HttpMethod,
  operation: OpenApiOperation,
): PublicOperation => {
  const responses = readResponses(document, operation);
  return {
    id: operation.operationId,
    title: operation.summary,
    description: operation.description ?? "",
    tag: readTag(document, operation.tags),
    method,
    path,
    availability: operation["x-codelabs-availability"],
    securitySchemes: (operation.security ?? []).flatMap((requirement) => Object.keys(requirement)),
    parameters: readParameters(document, operation),
    requestBody: readRequestBody(document, operation),
    responses,
    scenarios: completeScenarios(operation["x-codelabs-scenarios"] ?? [], responses),
  };
};

export const readOperations = (document: OpenApiDocument): PublicOperation[] =>
  Object.entries(document.paths).flatMap(([path, item]) =>
    HTTP_METHODS.flatMap((method) => {
      const operation = item[method];
      return operation === undefined ? [] : [readOperation(document, path, method, operation)];
    }),
  );
