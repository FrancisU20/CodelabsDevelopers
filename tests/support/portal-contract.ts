import { readFileSync } from "node:fs";
import { findScenarioExample } from "../../src/contract/find-scenario-example";
import type { OpenApiDocument } from "../../src/contract/openapi/openapi-document";
import type { PublicOperation } from "../../src/contract/public-operation";
import { readOperations } from "../../src/contract/read-operations";
import type { Scenario } from "../../src/contract/scenario";
import { PORTAL_PAGES } from "./portal-pages";

const PUBLISHED_CONTRACT = "out/invoicing/openapi.json";
const BAD_REQUEST = 400;

const operations = readOperations(JSON.parse(readFileSync(PUBLISHED_CONTRACT, "utf8")) as OpenApiDocument);

const toPageName = (operationId: string): string => operationId.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

export const getOperationPage = (operationId: string): string => {
  const page = PORTAL_PAGES.find((path) => path.endsWith(`/${toPageName(operationId)}`));
  if (page === undefined) throw new Error(`${operationId} has no page`);
  return page;
};

export const getOperation = (operationId: string): PublicOperation => {
  const operation = operations.find(({ id }) => id === operationId);
  if (operation === undefined) throw new Error(`${operationId} is not in the published contract`);
  return operation;
};

const readErrorCode = (operation: PublicOperation, scenario: Scenario): string | null => {
  const value = findScenarioExample(operation, scenario)?.value;
  const code = value !== null && typeof value === "object" && "code" in value ? value.code : null;
  return typeof code === "string" ? code : null;
};

export const getErrorScenario = (operation: PublicOperation) => {
  const [first] = operation.scenarios
    .filter(({ status }) => status > BAD_REQUEST)
    .flatMap((scenario) => {
      const code = readErrorCode(operation, scenario);
      return code === null ? [] : [{ id: scenario.id, status: scenario.status, code }];
    });
  if (first === undefined) throw new Error(`${operation.id} has no error scenario`);
  return first;
};

export const findLinkedScenario = () =>
  operations
    .flatMap(({ id: operationId, scenarios }) =>
      scenarios.flatMap(({ id, next }) => (next === undefined ? [] : [{ operationId, id, next }])),
    )
    .at(0);
