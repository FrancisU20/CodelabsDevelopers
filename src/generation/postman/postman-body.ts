export type PostmanBody =
  | { readonly mode: "raw"; readonly raw: string; readonly options: { readonly raw: { readonly language: "json" } } }
  | { readonly mode: "urlencoded"; readonly urlencoded: readonly { readonly key: string; readonly value: string }[] };
