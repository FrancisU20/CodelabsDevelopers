import type { OpenApiDocument } from "../contract/openapi/openapi-document";
import type { ContractReference } from "./contract-reference";

const SEPARATOR = "#/";

const readPath = (root: object | undefined, path: string): object | undefined =>
  path
    .split("/")
    .filter((segment) => segment !== "")
    .reduce<object | undefined>(
      (node, segment) => (node as Readonly<Record<string, object>> | undefined)?.[segment],
      root,
    );

export const findContractPart = (document: OpenApiDocument, reference: ContractReference): object | undefined => {
  if ("operation" in reference) {
    return Object.values(document.paths)
      .flatMap((item) => Object.values(item))
      .find(({ operationId }) => operationId === reference.operation);
  }
  if ("securityScheme" in reference) return document.components?.securitySchemes?.[reference.securityScheme];
  const [name = "", path = ""] = reference.schema.split(SEPARATOR);
  return readPath(document.components?.schemas?.[name] as object | undefined, path);
};
