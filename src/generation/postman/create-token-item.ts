import type { ClientCredentialsFlow } from "../../contract/openapi/client-credentials-flow";
import { REQUEST_VARIABLES } from "../../request/request-variables";
import { createSetting } from "./create-setting";
import type { PostmanItem } from "./postman-item";

const { accessToken, clientId, clientSecret, tokenUrl } = REQUEST_VARIABLES;

const SAVE_TOKEN = [
  "if (pm.response.code === 200) {",
  `  pm.collectionVariables.set("${accessToken}", pm.response.json().access_token);`,
  "}",
];

export const createTokenItem = ({ scopes }: ClientCredentialsFlow): PostmanItem => ({
  name: "Obtener token",
  request: {
    description: `Guarda el token en ${accessToken}. Quita del campo scope los permisos que tu cliente no tenga.`,
    method: "POST",
    url: `{{${tokenUrl}}}`,
    header: [],
    auth: { type: "basic", basic: [createSetting("username", clientId), createSetting("password", clientSecret)] },
    body: {
      mode: "urlencoded",
      urlencoded: [
        { key: "grant_type", value: "client_credentials" },
        { key: "scope", value: Object.keys(scopes).join(" ") },
      ],
    },
  },
  response: [],
  event: [{ listen: "test", script: { type: "text/javascript", exec: SAVE_TOKEN } }],
});
