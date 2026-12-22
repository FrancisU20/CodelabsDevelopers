import type { OperationParameter } from "../contract/operation-parameter";
import type { ParameterLocation } from "../contract/parameter-location";
import type { PublicOperation } from "../contract/public-operation";
import type { HttpRequest } from "./http-request";
import type { RequestDraft } from "./request-draft";
import type { RequestHeader } from "./request-header";
import { REQUEST_VARIABLES } from "./request-variables";
import type { TemplatePart } from "./template-part";
import { variableName } from "./variable-name";

const { accessToken, baseUrl } = REQUEST_VARIABLES;

export const AUTHORIZATION = "Authorization";

const PATH_PARAMETER = /\{([^}]+)\}/;

const literal = (text: string): TemplatePart => ({ kind: "literal", text });
const variable = (name: string): TemplatePart => ({ kind: "variable", name });

const valueOrVariable = (name: string, value: string | undefined): TemplatePart =>
  value ? literal(value) : variable(variableName(name));

const createPath = (path: string, draft: RequestDraft): TemplatePart[] =>
  path.split(PATH_PARAMETER).flatMap((segment, index) => {
    if (index % 2 === 0) return segment === "" ? [] : [literal(segment)];
    const value = draft.parameters[segment];
    return [valueOrVariable(segment, value && encodeURIComponent(value))];
  });

const createQuery = (parameters: readonly OperationParameter[], draft: RequestDraft): TemplatePart[] => {
  const pairs = parameters.flatMap(({ name }) => {
    const value = draft.parameters[name];
    return value ? [[name, value]] : [];
  });
  return pairs.length === 0 ? [] : [literal(`?${new URLSearchParams(pairs).toString()}`)];
};

const createHeaders = (
  operation: PublicOperation,
  parameters: readonly OperationParameter[],
  draft: RequestDraft,
): RequestHeader[] => [
  { name: AUTHORIZATION, value: [literal("Bearer "), variable(accessToken)] },
  ...(operation.requestBody === null
    ? []
    : [{ name: "Content-Type", value: [literal(operation.requestBody.mediaType)] }]),
  ...parameters
    .filter(({ name, required }) => required || draft.parameters[name])
    .map(({ name }) => ({ name, value: [valueOrVariable(name, draft.parameters[name])] })),
];

export const createHttpRequest = (operation: PublicOperation, draft: RequestDraft): HttpRequest => {
  const parametersIn = (location: ParameterLocation) => operation.parameters.filter((entry) => entry.location === location);
  return {
    method: operation.method,
    url: [variable(baseUrl), ...createPath(operation.path, draft), ...createQuery(parametersIn("query"), draft)],
    headers: createHeaders(operation, parametersIn("header"), draft),
    body: operation.requestBody === null ? null : draft.body,
  };
};
