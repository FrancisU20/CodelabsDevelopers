import type { ContractBundle } from "../../contract/contract-bundle";
import { findClientCredentials } from "../../contract/find-client-credentials";
import { REQUEST_VARIABLES } from "../../request/request-variables";
import { createPostmanItem } from "./create-postman-item";
import { createSetting } from "./create-setting";
import { createTokenItem } from "./create-token-item";
import { createVariables } from "./create-variables";
import type { PostmanCollection } from "./postman-collection";

const POSTMAN_SCHEMA = "https://schema.getpostman.com/json/collection/v2.1.0/collection.json";
const DESCRIPTION =
  "Completa las variables de conexión, ejecuta Obtener token y después cualquier operación. Guarda tus credenciales como valores actuales para que no se sincronicen con tu equipo.";

export const createPostmanCollection = ({ document, operations }: ContractBundle): PostmanCollection => {
  const flow = findClientCredentials(document);
  const tags = [...new Set(operations.map(({ tag }) => tag))];
  return {
    info: {
      name: document.info.title,
      version: document.info.version,
      description: DESCRIPTION,
      schema: POSTMAN_SCHEMA,
    },
    auth: { type: "bearer", bearer: [createSetting("token", REQUEST_VARIABLES.accessToken)] },
    variable: createVariables(operations),
    item: [
      ...(flow === undefined ? [] : [{ name: "Autenticación", item: [createTokenItem(flow)] }]),
      ...tags.map((name) => ({
        name,
        item: operations.filter(({ tag }) => tag === name).map(createPostmanItem),
      })),
    ],
  };
};
