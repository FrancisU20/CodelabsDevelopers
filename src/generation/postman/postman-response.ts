import type { PostmanRequest } from "./postman-request";

export interface PostmanResponse {
  readonly name: string;
  readonly originalRequest: PostmanRequest;
  readonly code: number;
  readonly header: readonly { readonly key: string; readonly value: string }[];
  readonly body: string;
}
