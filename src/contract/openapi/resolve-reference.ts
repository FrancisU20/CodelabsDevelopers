import { ContractError } from "../contract-error";
import type { OpenApiDocument } from "./openapi-document";
import type { OpenApiReference } from "./openapi-reference";

const LOCAL_PREFIX = "#/";

const isReference = (node: object): node is OpenApiReference => "$ref" in node;

const unescapePointer = (segment: string): string => segment.replaceAll("~1", "/").replaceAll("~0", "~");

const readSegment = (node: object | undefined, segment: string): object | undefined =>
  (node as Readonly<Record<string, object>> | undefined)?.[segment];

export const resolveReference = <Target extends object>(
  document: OpenApiDocument,
  node: Target | OpenApiReference,
): Target => {
  if (!isReference(node)) return node;
  if (!node.$ref.startsWith(LOCAL_PREFIX)) throw new ContractError(`External reference: ${node.$ref}`);
  const target = node.$ref
    .slice(LOCAL_PREFIX.length)
    .split("/")
    .map(unescapePointer)
    .reduce<object | undefined>(readSegment, document);
  if (target === undefined) throw new ContractError(`Unresolved reference: ${node.$ref}`);
  return resolveReference(document, target as Target | OpenApiReference);
};
