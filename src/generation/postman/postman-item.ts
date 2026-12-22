import type { PostmanEvent } from "./postman-event";
import type { PostmanRequest } from "./postman-request";
import type { PostmanResponse } from "./postman-response";

export interface PostmanItem {
  readonly name: string;
  readonly request: PostmanRequest;
  readonly response: readonly PostmanResponse[];
  readonly event?: readonly PostmanEvent[];
}
