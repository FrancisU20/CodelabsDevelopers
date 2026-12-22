export interface OpenApiSecurityScheme {
  readonly type: string;
  readonly flows?: { readonly clientCredentials?: { readonly scopes: Readonly<Record<string, string>> } };
}
