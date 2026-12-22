import type { PublicOperation } from "../../contract/public-operation";
import { createHttpRequest } from "../../request/create-http-request";
import { createRequestDraft } from "../../request/create-request-draft";
import { listVariables } from "../../request/list-variables";
import { REQUEST_VARIABLES } from "../../request/request-variables";
import { variableName } from "../../request/variable-name";
import type { PostmanVariable } from "./postman-variable";

const { accessToken, baseUrl, clientId, clientSecret, idempotencyKey, tokenUrl } = REQUEST_VARIABLES;

const createVariable = (key: string, description: string, value = ""): PostmanVariable => ({
  key,
  value,
  type: "string",
  description,
});

const CONNECTION: readonly PostmanVariable[] = [
  createVariable(baseUrl, "Dirección de la API, sin barra final."),
  createVariable(tokenUrl, "Dirección para obtener el token."),
  createVariable(clientId, "Identificador de tu cliente."),
  { ...createVariable(clientSecret, "Secreto de tu cliente."), type: "secret" },
  { ...createVariable(accessToken, "Lo completa la solicitud Obtener token."), type: "secret" },
  createVariable(
    idempotencyKey,
    "Genera una clave nueva en cada envío. Para reintentar, escribe la clave del envío original.",
    "{{$guid}}",
  ),
];

export const createVariables = (operations: readonly PublicOperation[]): PostmanVariable[] => {
  const descriptions = new Map(
    operations.flatMap(({ parameters }) =>
      parameters.map(({ name, description }): [string, string] => [variableName(name), description]),
    ),
  );
  const known = new Set(CONNECTION.map(({ key }) => key));
  const names = operations.flatMap((operation) =>
    listVariables(createHttpRequest(operation, createRequestDraft(operation))),
  );
  return [
    ...CONNECTION,
    ...[...new Set(names)]
      .filter((name) => !known.has(name))
      .map((name) => createVariable(name, descriptions.get(name) ?? "")),
  ];
};
