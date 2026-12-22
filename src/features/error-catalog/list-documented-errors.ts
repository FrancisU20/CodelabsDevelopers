import type { JsonObject } from "@/contract/json-object";
import type { JsonValue } from "@/contract/json-value";
import type { PublicOperation } from "@/contract/public-operation";
import { groupByTerm } from "../reference-list/group-by-term";
import type { ReferenceEntry } from "../reference-list/reference-entry";
import { ERROR_GUIDANCE } from "./error-guidance";

const FIRST_ERROR = 400;

const readTerm = (value: JsonValue): string[] => {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return [];
  const { code, message } = value as JsonObject;
  const term = code ?? message;
  return typeof term === "string" ? [term] : [];
};

export const listDocumentedErrors = (operations: readonly PublicOperation[]): ReferenceEntry[] => {
  const entries = operations
    .flatMap(({ responses }) => responses)
    .filter(({ status }) => status >= FIRST_ERROR)
    .flatMap(({ status, body }) =>
      (body?.examples ?? []).flatMap(({ title, value }) =>
        readTerm(value).map((term) => ({ term, status, description: ERROR_GUIDANCE[term] ?? title })),
      ),
    );
  return groupByTerm(entries);
};
