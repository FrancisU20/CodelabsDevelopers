import { findScenarioExample } from "../contract/find-scenario-example";
import type { PublicOperation } from "../contract/public-operation";
import type { Scenario } from "../contract/scenario";
import type { RequestDraft } from "../request/request-draft";
import { findViolations } from "./find-violations";
import type { SimulatedResponse } from "./simulated-response";

const FIRST_ERROR_STATUS = 400;
const BAD_REQUEST = 400;

const selectScenario = (operation: PublicOperation, requested: Scenario, isValid: boolean): Scenario => {
  if (isValid || requested.status >= FIRST_ERROR_STATUS) return requested;
  return operation.scenarios.find(({ status }) => status === BAD_REQUEST) ?? requested;
};

export const simulateRequest = (
  operation: PublicOperation,
  draft: RequestDraft,
  requested: Scenario,
): SimulatedResponse => {
  const violations = operation.requestBody === null ? [] : findViolations(operation.requestBody, draft.body);
  const scenario = selectScenario(operation, requested, violations.length === 0);
  return {
    status: scenario.status,
    headers: { "Content-Type": "application/json", ...scenario.headers },
    body: findScenarioExample(operation, scenario)?.value ?? null,
    violations,
    next: scenario.next ?? null,
  };
};
