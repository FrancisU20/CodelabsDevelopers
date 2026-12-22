import type { ReferenceEntry } from "./reference-entry";

type SingleEntry = Omit<ReferenceEntry, "statuses"> & { readonly status: number };

export const groupByTerm = (entries: readonly SingleEntry[]): ReferenceEntry[] =>
  [...Map.groupBy(entries, ({ term }) => term)].map(([term, matches]) => ({
    term,
    statuses: [...new Set(matches.map(({ status }) => status))],
    description: matches[0]?.description ?? "",
  }));
