export type ContractReference =
  | { readonly operation: string }
  | { readonly schema: string }
  | { readonly securityScheme: string };
