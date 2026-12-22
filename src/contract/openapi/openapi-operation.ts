import type { Availability } from "../availability";
import type { Scenario } from "../scenario";
import type { OpenApiParameter } from "./openapi-parameter";
import type { OpenApiReference } from "./openapi-reference";
import type { OpenApiRequestBody } from "./openapi-request-body";
import type { OpenApiResponse } from "./openapi-response";

export interface OpenApiOperation {
  readonly operationId: string;
  readonly summary: string;
  readonly description?: string;
  readonly tags: readonly string[];
  readonly parameters?: readonly (OpenApiParameter | OpenApiReference)[];
  readonly requestBody?: OpenApiRequestBody | OpenApiReference;
  readonly responses: Readonly<Record<string, OpenApiResponse | OpenApiReference>>;
  readonly security?: readonly Readonly<Record<string, readonly string[]>>[];
  readonly "x-codelabs-availability": Availability;
  readonly "x-codelabs-scenarios"?: readonly Scenario[];
}
