import type { OpenApiDocument } from "../contract/openapi/openapi-document";
import type { ContractReference } from "./contract-reference";
import { findContractPart } from "./find-contract-part";
import { fingerprint } from "./fingerprint";
import type { Guide } from "./guide";
import type { GuideFingerprints } from "./guide-fingerprints";
import type { GuideReview } from "./guide-review";

const describe = (reference: ContractReference): string => Object.entries(reference).flat().join(":");

export const reviewGuides = (
  guides: readonly Guide[],
  document: OpenApiDocument,
  recorded: GuideFingerprints,
): GuideReview => {
  const parts = guides.flatMap(({ name, references }) =>
    references.map((reference) => ({
      guide: name,
      label: describe(reference),
      part: findContractPart(document, reference),
    })),
  );
  const present = parts.flatMap(({ guide, label, part }) =>
    part === undefined ? [] : [{ guide, label, hash: fingerprint(part) }],
  );
  const byGuide = Map.groupBy(present, ({ guide }) => guide);
  return {
    missing: parts.filter(({ part }) => part === undefined).map(({ guide, label }) => `${guide}: ${label}`),
    outdated: present
      .filter(({ guide, label, hash }) => recorded[guide]?.[label] !== hash)
      .map(({ guide, label }) => `${guide}: ${label}`),
    fingerprints: Object.fromEntries(
      [...byGuide].map(([guide, entries]) => [
        guide,
        Object.fromEntries(entries.map(({ label, hash }) => [label, hash])),
      ]),
    ),
  };
};
