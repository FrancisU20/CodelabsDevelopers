import type { HttpRequest } from "../../request/http-request";

export interface CodeGenerator {
  readonly id: string;
  readonly label: string;
  readonly syntax: string;
  readonly generate: (request: HttpRequest) => string;
}
