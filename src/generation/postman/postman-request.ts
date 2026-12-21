export interface PostmanRequest {
  readonly method: string;
  readonly url: string;
  readonly header: readonly { readonly key: string; readonly value: string }[];
  readonly body?: { readonly mode: "raw"; readonly raw: string; readonly options: { readonly raw: { readonly language: "json" } } };
}
