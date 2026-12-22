import type { Availability } from "./availability";
import type { HttpMethod } from "./http-method";
import type { OperationBody } from "./operation-body";
import type { OperationParameter } from "./operation-parameter";
import type { OperationResponse } from "./operation-response";
import type { Scenario } from "./scenario";

export interface PublicOperation {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly tag: string;
  readonly method: HttpMethod;
  readonly path: string;
  readonly availability: Availability;
  readonly securitySchemes: readonly string[];
  readonly parameters: readonly OperationParameter[];
  readonly requestBody: OperationBody | null;
  readonly responses: readonly OperationResponse[];
  readonly scenarios: readonly Scenario[];
}
