import type { OperationBody } from "./operation-body";

export interface OperationResponse {
  readonly status: number;
  readonly description: string;
  readonly body: OperationBody | null;
}
