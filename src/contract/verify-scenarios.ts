import { ContractError } from "./contract-error";
import { findScenarioExample } from "./find-scenario-example";
import type { PublicOperation } from "./public-operation";
import type { Scenario } from "./scenario";

const describeProblems = (
  operations: readonly PublicOperation[],
  operation: PublicOperation,
  scenario: Scenario,
): string[] => {
  const { request, next } = scenario;
  const hasRequest = request === undefined || operation.requestBody?.examples.some(({ name }) => name === request);
  const hasNext =
    next === undefined ||
    operations.find(({ id }) => id === next.operation)?.scenarios.some(({ id }) => id === next.scenario);
  return [
    ...(findScenarioExample(operation, scenario) ? [] : ["response example"]),
    ...(hasRequest ? [] : ["request example"]),
    ...(hasNext ? [] : ["next scenario"]),
  ].map((missing) => `${operation.id}/${scenario.id}: missing ${missing}`);
};

export const verifyScenarios = (operations: readonly PublicOperation[]): void => {
  const problems = operations.flatMap((operation) =>
    operation.scenarios.flatMap((scenario) => describeProblems(operations, operation, scenario)),
  );
  if (problems.length > 0) throw new ContractError(problems.join("\n"));
};
