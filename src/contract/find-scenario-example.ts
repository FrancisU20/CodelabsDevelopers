import type { NamedExample } from "./named-example";
import type { PublicOperation } from "./public-operation";
import type { Scenario } from "./scenario";

export const findScenarioExample = (operation: PublicOperation, scenario: Scenario): NamedExample | undefined =>
  operation.responses
    .find(({ status }) => status === scenario.status)
    ?.body?.examples.find(({ name }) => name === scenario.example);
