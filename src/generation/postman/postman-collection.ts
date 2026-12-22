import type { PostmanAuth } from "./postman-auth";
import type { PostmanItem } from "./postman-item";
import type { PostmanVariable } from "./postman-variable";

export interface PostmanCollection {
  readonly info: {
    readonly name: string;
    readonly version: string;
    readonly description: string;
    readonly schema: string;
  };
  readonly auth: PostmanAuth;
  readonly variable: readonly PostmanVariable[];
  readonly item: readonly { readonly name: string; readonly item: readonly PostmanItem[] }[];
}
