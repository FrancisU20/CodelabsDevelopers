import type { JsonValue } from "@/contract/json-value";
import type { PublicOperation } from "@/contract/public-operation";
import { groupByTerm } from "../reference-list/group-by-term";
import type { ReferenceEntry } from "../reference-list/reference-entry";
import { ERROR_GUIDANCE } from "./error-guidance";

const FIRST_ERROR = 400;

const readCode = (value: JsonValue): string[] => {
  const code = value !== null && typeof value === "object" && "code" in value ? value.code : undefined;
  return typeof code === "string" ? [code] : [];
};

export const listDocumentedErrors = (operations: readonly PublicOperation[]): ReferenceEntry[] => {
  const entries = operations
    .flatMap(({ responses }) => responses)
    .filter(({ status }) => status >= FIRST_ERROR)
    .flatMap(({ status, body }) =>
      (body?.examples ?? []).flatMap(({ title, value }) =>
        readCode(value).map((term) => ({ term, status, description: ERROR_GUIDANCE[term] ?? title })),
      ),
    );
  return groupByTerm(entries);
};
