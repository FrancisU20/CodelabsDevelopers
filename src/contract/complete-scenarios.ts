import type { OperationResponse } from "./operation-response";
import type { Scenario } from "./scenario";

export const completeScenarios = (
  declared: readonly Scenario[],
  responses: readonly OperationResponse[],
): Scenario[] => {
  const derived = responses.flatMap(({ status, body }) =>
    (body?.examples ?? [])
      .filter(({ name }) => !declared.some((scenario) => scenario.status === status && scenario.example === name))
      .map(({ name, title }) => ({ id: `${status}-${name}`, title, status, example: name })),
  );
  return [...declared, ...derived];
};
