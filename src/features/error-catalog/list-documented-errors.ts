import type { JsonValue } from "@/contract/json-value";
import type { PublicOperation } from "@/contract/public-operation";
import type { DocumentedError } from "./documented-error";

const FIRST_ERROR = 400;

const readCode = (value: JsonValue): string[] => {
  const code = value !== null && typeof value === "object" && "code" in value ? value.code : undefined;
  return typeof code === "string" ? [code] : [];
};

export const listDocumentedErrors = (operations: readonly PublicOperation[]): DocumentedError[] => {
  const entries = operations
    .flatMap(({ responses }) => responses)
    .filter(({ status }) => status >= FIRST_ERROR)
    .flatMap(({ status, body }) =>
      (body?.examples ?? []).flatMap(({ value }) => readCode(value).map((code) => ({ code, status }))),
    );
  return [...Map.groupBy(entries, ({ code }) => code)]
    .map(([code, matches]) => ({ code, statuses: [...new Set(matches.map(({ status }) => status))] }))
    .sort((first, second) => first.code.localeCompare(second.code));
};
