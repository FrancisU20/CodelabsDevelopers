import type { JsonValue } from "../contract/json-value";
import type { ScenarioLink } from "../contract/scenario-link";
import type { Violation } from "./violation";

export interface SimulatedResponse {
  readonly status: number;
  readonly headers: Readonly<Record<string, string>>;
  readonly body: JsonValue | null;
  readonly violations: readonly Violation[];
  readonly next: ScenarioLink | null;
}
