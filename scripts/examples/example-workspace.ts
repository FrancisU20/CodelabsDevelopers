import type { startLocalApi } from "./start-local-api";

export interface ExampleWorkspace {
  readonly directory: string;
  readonly api: Awaited<ReturnType<typeof startLocalApi>>;
}
