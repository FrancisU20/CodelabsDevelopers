import type { ClientCredentialsFlow } from "./openapi/client-credentials-flow";
import type { OpenApiDocument } from "./openapi/openapi-document";

export const findClientCredentials = ({ components }: OpenApiDocument): ClientCredentialsFlow | undefined =>
  Object.values(components?.securitySchemes ?? {}).flatMap(({ flows }) => flows?.clientCredentials ?? [])[0];
