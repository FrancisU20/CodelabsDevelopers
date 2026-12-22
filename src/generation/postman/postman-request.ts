import type { PostmanAuth } from "./postman-auth";
import type { PostmanBody } from "./postman-body";

export interface PostmanRequest {
  readonly description?: string;
  readonly method: string;
  readonly url: string;
  readonly header: readonly { readonly key: string; readonly value: string }[];
  readonly auth?: PostmanAuth;
  readonly body?: PostmanBody;
}
