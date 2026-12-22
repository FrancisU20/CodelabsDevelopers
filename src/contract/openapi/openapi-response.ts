import type { OpenApiContent } from "./openapi-content";
import type { OpenApiHeader } from "./openapi-header";
import type { OpenApiReference } from "./openapi-reference";

export interface OpenApiResponse {
  readonly description: string;
  readonly headers?: Readonly<Record<string, OpenApiHeader | OpenApiReference>>;
  readonly content?: OpenApiContent;
}
