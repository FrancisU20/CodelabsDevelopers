import type { PublicOperation } from "@/contract/public-operation";
import { ReferenceList } from "../reference-list/reference-list";
import { listDocumentedErrors } from "./list-documented-errors";

export const ErrorCatalog = ({ operations }: { readonly operations: readonly PublicOperation[] }) => (
  <ReferenceList
    entries={listDocumentedErrors(operations).sort((first, second) => first.term.localeCompare(second.term))}
  />
);
