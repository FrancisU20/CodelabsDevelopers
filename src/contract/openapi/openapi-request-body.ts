import type { OpenApiContent } from "./openapi-content";

export interface OpenApiRequestBody {
  readonly required?: boolean;
  readonly content: OpenApiContent;
}
