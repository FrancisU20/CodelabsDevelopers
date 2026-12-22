import type { OperationBody } from "./operation-body";
import type { ResponseHeader } from "./response-header";

export interface OperationResponse {
  readonly status: number;
  readonly description: string;
  readonly headers: readonly ResponseHeader[];
  readonly body: OperationBody | null;
}
