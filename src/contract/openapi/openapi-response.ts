import type { OpenApiContent } from "./openapi-content";

export interface OpenApiResponse {
  readonly description: string;
  readonly content?: OpenApiContent;
}
