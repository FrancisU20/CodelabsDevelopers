import { describe, expect, it } from "vitest";
import { loadContract } from "@/contract/load-contract";
import { findViolations } from "@/simulation/find-violations";
import { createContractFiles, createSource, DEVELOPMENT_ORIGIN, readPublishedDocument } from "../support/contract-fixture";

const document = readPublishedDocument();
const invoicePath = "/v1/issuers/{issuerId}/invoices";

const withInvoiceScenario = (scenario: object) => {
  const item = document.paths[invoicePath];
  return {
    ...document,
    paths: { ...document.paths, [invoicePath]: { post: { ...item?.post, "x-codelabs-scenarios": [scenario] } } },
  };
};

const withPreviewOperation = () => {
  const draft = structuredClone(document);
  Object.assign(draft.paths[invoicePath]?.post ?? {}, { "x-codelabs-availability": "preview" });
  return draft;
};

const withPreviewSchema = (pointer: "field" | "schema") => {
  const draft = structuredClone(document);
  const schemas = draft.components?.schemas as unknown as Record<string, { properties: Record<string, object> }>;
  const target = pointer === "field" ? schemas.InvoiceRequest?.properties.deliveryEmail : schemas.FiscalStatus;
  Object.assign(target ?? {}, { "x-codelabs-availability": "preview" });
  return draft;
};

const scenario = { id: "broken", title: "Broken", status: 202, example: "accepted" };

describe("loadContract", () => {
  it("loadContract_PublishedContract_KeepsEveryExampleValid", async () => {
    const { operations } = await loadContract(createSource(document), "production");
    const bodies = operations.flatMap(({ requestBody, responses }) => [requestBody, ...responses.map(({ body }) => body)]);

    const invalid = bodies.flatMap((body) =>
      (body?.examples ?? []).flatMap(({ name, value }) =>
        body && findViolations(body, JSON.stringify(value)).length > 0 ? [name] : [],
      ),
    );

    expect(operations).toHaveLength(5);
    expect(invalid).toEqual([]);
  });

  it("loadContract_PathsInAnyOrder_FollowsTheDeclaredFlow", async () => {
    const paths = Object.fromEntries(Object.entries(document.paths).reverse());
    const { operations } = await loadContract(createSource({ ...document, paths }), "production");

    expect(operations.map(({ id }) => id)).toEqual([
      "createInvoice",
      "getDocument",
      "createDownloadUrl",
      "getSnapshot",
      "listChanges",
    ]);
  });

  it("loadContract_ContentDiffersFromManifest_Rejects", async () => {
    const files = { ...createContractFiles(document), document: new TextEncoder().encode("{}") };

    await expect(loadContract({ read: async () => files }, "production")).rejects.toThrow("does not match its manifest");
  });

  it.each([
    ["preview channel", createSource(document, { channel: "preview" }), "Expected channel production"],
    ["development origin", createSource(document, DEVELOPMENT_ORIGIN), "unexpected origin"],
    ["missing sequence", createSource(document, { activationSequence: undefined }), "activation sequence"],
    [
      "preview operation",
      createSource(withPreviewOperation()),
      "Content not allowed in production",
    ],
  ])("loadContract_ProductionWith %s_Rejects", async (_case, source, message) => {
    await expect(loadContract(source, "production")).rejects.toThrow(message);
  });

  it.each([
    ["field", "InvoiceRequest/properties/deliveryEmail"],
    ["schema", "FiscalStatus"],
  ] as const)("loadContract_ReleasedOperationWithPreview %s_Rejects", async (pointer, location) => {
    const source = createSource(withPreviewSchema(pointer));

    await expect(loadContract(source, "production")).rejects.toThrow(`#/components/schemas/${location}/`);
  });

  it.each([
    ["response example", { ...scenario, example: "unknown" }],
    ["request example", { ...scenario, request: "unknown" }],
    ["next scenario", { ...scenario, next: { operation: "getDocument", scenario: "unknown" } }],
  ])("loadContract_ScenarioWithUnknown %s_Rejects", async (missing, broken) => {
    await expect(loadContract(createSource(withInvoiceScenario(broken)), "production")).rejects.toThrow(
      `createInvoice/broken: missing ${missing}`,
    );
  });
});
