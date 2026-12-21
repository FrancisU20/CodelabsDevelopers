import type { HttpMethod } from "../contract/http-method";
import type { RequestHeader } from "./request-header";
import type { TemplatePart } from "./template-part";

export interface HttpRequest {
  readonly method: HttpMethod;
  readonly url: readonly TemplatePart[];
  readonly headers: readonly RequestHeader[];
  readonly body: string | null;
}
