import type { PostmanItem } from "./postman-item";

export interface PostmanCollection {
  readonly info: { readonly name: string; readonly version: string; readonly schema: string };
  readonly variable: readonly { readonly key: string; readonly value: string }[];
  readonly item: readonly { readonly name: string; readonly item: readonly PostmanItem[] }[];
}
