import type { ScenarioLink } from "./scenario-link";

export interface Scenario {
  readonly id: string;
  readonly title: string;
  readonly status: number;
  readonly example: string;
  readonly request?: string;
  readonly headers?: Readonly<Record<string, string>>;
  readonly next?: ScenarioLink;
}
