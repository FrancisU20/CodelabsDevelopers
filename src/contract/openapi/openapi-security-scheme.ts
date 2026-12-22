import type { ClientCredentialsFlow } from "./client-credentials-flow";

export interface OpenApiSecurityScheme {
  readonly type: string;
  readonly flows?: { readonly clientCredentials?: ClientCredentialsFlow };
}
