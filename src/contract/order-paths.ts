import { listPathOperations } from "./list-path-operations";
import type { OpenApiDocument } from "./openapi/openapi-document";
import type { OpenApiOperation } from "./openapi/openapi-operation";

const leadsTo = (operation: OpenApiOperation, id: string): boolean =>
  operation["x-codelabs-scenarios"]?.some(({ next }) => next?.operation === id) ?? false;

const countPreviousSteps = (operations: readonly OpenApiOperation[], id: string): number => {
  const others = operations.filter(({ operationId }) => operationId !== id);
  const previous = others.filter((operation) => leadsTo(operation, id));
  return Math.max(0, ...previous.map(({ operationId }) => 1 + countPreviousSteps(others, operationId)));
};

export const orderPaths = (document: OpenApiDocument): OpenApiDocument => {
  const entries = Object.entries(document.paths);
  const operations = entries.flatMap(([, item]) => listPathOperations(item));
  const tags = (document.tags ?? []).map(({ name }) => name);
  const ranked = entries.map(([path, item]) => {
    const own = listPathOperations(item);
    return {
      path,
      item,
      tag: tags.indexOf(own[0]?.tags[0] ?? ""),
      step: Math.min(...own.map(({ operationId }) => countPreviousSteps(operations, operationId))),
    };
  });
  const ordered = ranked.sort((first, second) => first.tag - second.tag || first.step - second.step);
  return { ...document, paths: Object.fromEntries(ordered.map(({ path, item }) => [path, item])) };
};
