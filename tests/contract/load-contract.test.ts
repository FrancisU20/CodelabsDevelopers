import { describe, expect, it } from "vitest";
import { loadContract } from "@/contract/load-contract";
import { findViolations } from "@/simulation/find-violations";
import { createContractFiles, createSource, PRODUCTION_ORIGIN, readProvisionalDocument } from "../support/contract-fixture";

const document = readProvisionalDocument();
const invoicePath = "/v1/issuers/{issuerId}/invoices";

const withInvoiceScenario = (scenario: object) => {
  const item = document.paths[invoicePath];
  return {
    ...document,
    paths: { ...document.paths, [invoicePath]: { post: { ...item?.post, "x-codelabs-scenarios": [scenario] } } },
  };
};

const scenario = { id: "broken", title: "Broken", status: 202, example: "accepted" };

describe("loadContract", () => {
  it("loadContract_ProvisionalContract_KeepsEveryExampleValid", async () => {
    const { operations } = await loadContract(createSource(document), "provisional");
    const bodies = operations.flatMap(({ requestBody, responses }) => [requestBody, ...responses.map(({ body }) => body)]);

    const invalid = bodies.flatMap((body) =>
      (body?.examples ?? []).flatMap(({ name, value }) =>
        body && findViolations(body, JSON.stringify(value)).length > 0 ? [name] : [],
      ),
    );

    expect(operations).toHaveLength(6);
    expect(invalid).toEqual([]);
  });

  it("loadContract_ContentDiffersFromManifest_Rejects", async () => {
    const files = { ...createContractFiles(document), document: new TextEncoder().encode("{}") };

    await expect(loadContract({ read: async () => files }, "provisional")).rejects.toThrow("does not match its manifest");
  });

  it.each([
    ["provisional channel", createSource(document), "Expected channel production"],
    ["development origin", createSource(document, { channel: "production" }), "unexpected origin"],
    ["missing sequence", createSource(document, PRODUCTION_ORIGIN), "activation sequence"],
    [
      "preview operation",
      createSource(document, { ...PRODUCTION_ORIGIN, activationSequence: 1 }),
      "Operations not allowed in production",
    ],
  ])("loadContract_ProductionWith %s_Rejects", async (_case, source, message) => {
    await expect(loadContract(source, "production")).rejects.toThrow(message);
  });

  it.each([
    ["response example", { ...scenario, example: "unknown" }],
    ["request example", { ...scenario, request: "unknown" }],
    ["next scenario", { ...scenario, next: { operation: "getDocument", scenario: "unknown" } }],
  ])("loadContract_ScenarioWithUnknown %s_Rejects", async (missing, broken) => {
    await expect(loadContract(createSource(withInvoiceScenario(broken)), "provisional")).rejects.toThrow(
      `createInvoice/broken: missing ${missing}`,
    );
  });
});
