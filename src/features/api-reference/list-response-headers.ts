import type { PublicOperation } from "@/contract/public-operation";
import { groupByTerm } from "../reference-list/group-by-term";
import type { ReferenceEntry } from "../reference-list/reference-entry";
import { stripCodeMarks } from "../shell/strip-code-marks";

export const listResponseHeaders = ({ responses }: PublicOperation): ReferenceEntry[] =>
  groupByTerm(
    responses.flatMap(({ status, headers }) =>
      headers.map(({ name, description }) => ({ term: name, status, description: stripCodeMarks(description) })),
    ),
  );
