import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { OpenApiDocument } from "@/contract/openapi/openapi-document";
import type { GuideFingerprints } from "@/editorial/guide-fingerprints";
import { readGuides } from "@/editorial/read-guides";
import { reviewGuides } from "@/editorial/review-guides";
import { readProvisionalDocument } from "../support/contract-fixture";

const guides = [{ name: "numeracion", references: [{ schema: "InvoiceRequest#/properties/secuencial" }] }];
const label = "numeracion: schema:InvoiceRequest#/properties/secuencial";

type Properties = Record<string, Record<string, unknown>>;

const editProperties = (change: (properties: Properties) => unknown): OpenApiDocument => {
  const draft = structuredClone(readProvisionalDocument());
  change((draft.components?.schemas?.InvoiceRequest as unknown as { properties: Properties }).properties);
  return draft;
};

const review = (document: OpenApiDocument) =>
  reviewGuides(guides, document, reviewGuides(guides, readProvisionalDocument(), {}).fingerprints);

describe("reviewGuides", () => {
  it.each<[string, (properties: Properties) => unknown, string[], string[]]>([
    ["UnrelatedChange", (properties) => (properties.placa = { type: "string" }), [], []],
    ["ReferencedPartChanged", (properties) => (properties.secuencial = { type: "string" }), [], [label]],
    ["ReferencedPartRemoved", (properties) => delete properties.secuencial, [label], []],
  ])("reviewGuides_%s_ReportsOnlyAffectedGuides", (_case, change, missing, outdated) => {
    expect(review(editProperties(change))).toMatchObject({ missing, outdated });
  });

  it("reviewGuides_PublishedGuides_MatchTheRecordedContract", async () => {
    const recorded = JSON.parse(readFileSync("content/contract-fingerprints.json", "utf8")) as GuideFingerprints;

    const { missing, outdated } = reviewGuides(await readGuides("content/invoicing"), readProvisionalDocument(), recorded);

    expect({ missing, outdated }).toEqual({ missing: [], outdated: [] });
  });
});
