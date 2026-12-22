import { findScenarioExample } from "../contract/find-scenario-example";
import type { PublicOperation } from "../contract/public-operation";
import type { Scenario } from "../contract/scenario";
import type { RequestDraft } from "../request/request-draft";
import { findParameterViolations } from "./find-parameter-violations";
import { findViolations } from "./find-violations";
import type { SimulatedResponse } from "./simulated-response";

const FIRST_ERROR_STATUS = 400;
const BAD_REQUEST = 400;
const INVALID_REQUEST_EXAMPLE = "invalidRequest";

const selectScenario = ({ scenarios }: PublicOperation, requested: Scenario, isValid: boolean): Scenario => {
  if (isValid || requested.status >= FIRST_ERROR_STATUS) return requested;
  const rejections = scenarios.filter(({ status }) => status === BAD_REQUEST);
  return rejections.find(({ example }) => example === INVALID_REQUEST_EXAMPLE) ?? rejections[0] ?? requested;
};

export const simulateRequest = (
  operation: PublicOperation,
  draft: RequestDraft,
  requested: Scenario,
): SimulatedResponse => {
  const violations = [
    ...findParameterViolations(operation.parameters, draft),
    ...(operation.requestBody === null ? [] : findViolations(operation.requestBody, draft.body)),
  ];
  const scenario = selectScenario(operation, requested, violations.length === 0);
  return {
    status: scenario.status,
    headers: { "Content-Type": "application/json", ...scenario.headers },
    body: findScenarioExample(operation, scenario)?.value ?? null,
    violations,
    next: scenario.next ?? null,
  };
};
