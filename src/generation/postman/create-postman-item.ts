import { findScenarioExample } from "../../contract/find-scenario-example";
import type { PublicOperation } from "../../contract/public-operation";
import type { Scenario } from "../../contract/scenario";
import { AUTHORIZATION, createHttpRequest } from "../../request/create-http-request";
import { createRequestDraft } from "../../request/create-request-draft";
import type { TemplatePart } from "../../request/template-part";
import type { PostmanItem } from "./postman-item";
import type { PostmanRequest } from "./postman-request";
import type { PostmanResponse } from "./postman-response";

const INDENT = 2;

const renderText = (parts: readonly TemplatePart[]): string =>
  parts.map((part) => (part.kind === "literal" ? part.text : `{{${part.name}}}`)).join("");

const createRequest = (operation: PublicOperation, exampleName?: string): PostmanRequest => {
  const { method, url, headers, body } = createHttpRequest(operation, createRequestDraft(operation, exampleName));
  return {
    method: method.toUpperCase(),
    url: renderText(url),
    header: headers.filter(({ name }) => name !== AUTHORIZATION).map(({ name, value }) => ({ key: name, value: renderText(value) })),
    ...(body === null ? {} : { body: { mode: "raw", raw: body, options: { raw: { language: "json" } } } }),
  };
};

const createResponse = (operation: PublicOperation, scenario: Scenario): PostmanResponse => ({
  name: scenario.title,
  originalRequest: createRequest(operation, scenario.request),
  code: scenario.status,
  header: Object.entries(scenario.headers ?? {}).map(([key, value]) => ({ key, value })),
  body: JSON.stringify(findScenarioExample(operation, scenario)?.value, null, INDENT),
});

export const createPostmanItem = (operation: PublicOperation): PostmanItem => ({
  name: operation.title,
  request: { description: operation.description, ...createRequest(operation) },
  response: operation.scenarios.map((scenario) => createResponse(operation, scenario)),
});
