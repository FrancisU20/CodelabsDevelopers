import { describe, expect, it } from "vitest";
import type { AdmissionRequest } from "@/admission/admission-request";
import { admitContract } from "@/admission/admit-contract";
import { oasdiffComparator } from "@/admission/oasdiff/oasdiff-comparator";
import type { ContractManifest } from "@/contract/contract-manifest";
import { loadContract } from "@/contract/load-contract";
import { createExtendedDocument, createSource, readProvisionalDocument } from "../support/contract-fixture";

interface Draft {
  [key: string]: Draft;
}
type Edit = (draft: Draft) => unknown;

const DOCUMENT_PATH = "/v1/documents/{documentId}";
const comparator = oasdiffComparator(".tools/oasdiff/oasdiff", "contract/incompatible-changes.txt");

const edit = (change: Edit, version: string, document: object = readProvisionalDocument()) => {
  const draft = structuredClone(document) as unknown as Draft;
  change(draft);
  return { ...draft, info: { ...(draft.info as object), version } };
};

const load = (document: object, overrides: Partial<ContractManifest>) =>
  loadContract(createSource(document, overrides), "provisional");

const publish = (change: Edit = () => undefined) =>
  load(edit(change, "1.2.0"), { apiVersion: "1.2.0", activationSequence: 7 });

const propose = (change: Edit, version = "1.3.0", overrides: Partial<ContractManifest> = {}) =>
  load(edit(change, version), { apiVersion: version, activationSequence: 8, ...overrides });

const admit = async (request: Partial<AdmissionRequest> & Pick<AdmissionRequest, "candidate">) =>
  (await admitContract({ published: null, restored: null, decision: null, ...request }, comparator)).map(
    ({ rule, isBlocking }) => `${isBlocking ? "blocked" : "notice"}:${rule}`,
  );

const asList = (node: Draft | undefined) => node as unknown as string[];
const getSchemas = (draft: Draft) => draft.components?.schemas as Draft;
const getOperation = (draft: Draft) => draft.paths?.[DOCUMENT_PATH]?.get as Draft;
const removeResponse = (path: string, status: number): Edit => (draft) => {
  const operation = draft.paths?.[path]?.get as Draft;
  const scenarios = operation["x-codelabs-scenarios"] as unknown as { status: number }[];
  delete operation.responses?.[status];
  Object.assign(operation, { "x-codelabs-scenarios": scenarios.filter((scenario) => scenario.status !== status) });
};
const removeSequential: Edit = (draft) => delete getSchemas(draft).Document?.properties?.secuencial;

describe("admitContract", () => {
  it("admitContract_FirstPublication_Admits", async () => {
    expect(await admit({ candidate: await propose(() => undefined) })).toEqual([]);
  });

  it("admitContract_FieldAndOperationAdded_Admits", async () => {
    const candidate = await load(edit(() => undefined, "1.3.0", createExtendedDocument()), {
      apiVersion: "1.3.0",
      activationSequence: 8,
    });

    expect(await admit({ candidate, published: await publish() })).toEqual([]);
  });

  it.each<[string, Edit]>([
    ["ResponseFieldRemoved", removeSequential],
    ["RequestFieldRemoved", (draft) => delete getSchemas(draft).InvoiceRequest?.properties?.secuencial],
    ["OperationRemoved", (draft) => delete draft.paths?.["/v1/issuers/{issuerId}/delivery-capacity"]],
    ["TypeChanged", (draft) => Object.assign(getSchemas(draft).InvoiceRequest?.properties?.externalId ?? {}, { type: "integer" })],
    ["FieldBecameRequired", (draft) => asList(getSchemas(draft).InvoiceRequest?.required).push("secuencial")],
    ["ConstraintTightened", (draft) => Object.assign(getSchemas(draft).InvoiceRequest?.properties?.externalId ?? {}, { maxLength: 40 })],
    ["ScopeChanged", (draft) => Object.assign(getOperation(draft), { security: [{ oauth: ["invoicing/feed.read"] }] })],
    ["ErrorResponseRemoved", removeResponse("/v1/issuers/{issuerId}/delivery-capacity", 503)],
    ["ResponseValueAdded", (draft) => asList(getSchemas(draft).FiscalStatus?.enum).push("NEW_STATUS")],
    ["ResponseValueRemoved", (draft) => asList(getSchemas(draft).FiscalStatus?.enum).shift()],
  ])("admitContract_%s_BlocksCompatibility", async (_case, change) => {
    expect(await admit({ candidate: await propose(change), published: await publish() })).toContain(
      "blocked:compatibility",
    );
  });

  it.each([
    ["ExactDecisionAndMajorVersion", "2.0.0", undefined, "notice:accepted-incompatibility"],
    ["ExactDecisionWithoutMajorVersion", "1.3.0", undefined, "blocked:api-version"],
    ["DecisionForOtherContent", "2.0.0", "0".repeat(64), "blocked:compatibility"],
  ])("admitContract_%s_AppliesTheDecision", async (_case, version, digest, expected) => {
    const candidate = await propose(removeSequential, version);
    const contractSha256 = digest ?? candidate.manifest.contract.sha256;
    const decision = { contractSha256, reason: "Campo retirado", decidedAt: "2026-12-21T00:00:00Z" };

    const outcome = await admit({ candidate, published: await publish(), decision });

    expect(new Set(outcome.filter((entry) => !entry.endsWith("example-conformance")))).toEqual(new Set([expected]));
  });

  it("admitContract_ContentChangedWithSameVersion_BlocksVersion", async () => {
    const candidate = await propose((draft) => Object.assign(getOperation(draft), { description: "Otro texto" }), "1.2.0");

    expect(await admit({ candidate, published: await publish() })).toEqual(["blocked:api-version"]);
  });

  it.each([
    ["Older", 6],
    ["Repeated", 7],
  ])("admitContract_%sActivationWithOtherContent_BlocksOrder", async (_case, activationSequence) => {
    const candidate = await propose(() => undefined, "1.3.0", { activationSequence });

    expect(await admit({ candidate, published: await publish() })).toEqual(["blocked:activation-order"]);
  });

  it.each<[string, Edit, string[]]>([
    ["ExactCopy", removeSequential, []],
    ["AlteredCopy", () => undefined, ["blocked:rollback"]],
  ])("admitContract_RollbackWith%s_ComparesTheRestoredContent", async (_case, change, expected) => {
    const rollback = { activationKind: "rollback", rollbackOf: 5 } as const;
    const restored = await propose(removeSequential, "1.1.0", { activationSequence: 5 });
    const candidate = await propose(change, "1.1.0", rollback);

    const outcome = await admit({ candidate, restored, published: await publish() });

    expect(outcome.filter((entry) => !entry.endsWith("example-conformance"))).toEqual(expected);
  });

  it.each<[string, Edit, string]>([
    ["InvalidStructure", (draft) => Object.assign(draft.paths ?? {}, { "without-slash": {} }), "openapi-structure"],
    [
      "ExternalReference",
      (draft) => Object.assign(getSchemas(draft), { Remote: { $ref: "https://example.com/schema.json" } }),
      "local-references",
    ],
    [
      "RepeatedOperation",
      (draft) => Object.assign(draft.paths ?? {}, { "/v1/copies/{documentId}": draft.paths?.[DOCUMENT_PATH] }),
      "unique-operations",
    ],
    [
      "ParametersSharedByThePath",
      (draft) => Object.assign(draft.paths?.[DOCUMENT_PATH] ?? {}, { parameters: getOperation(draft).parameters }),
      "supported-content",
    ],
    [
      "UnsupportedMethod",
      (draft) => Object.assign(draft.paths?.[DOCUMENT_PATH] ?? {}, { head: { responses: { 200: { description: "" } } } }),
      "supported-content",
    ],
    ["Webhook", (draft) => Object.assign(draft, { webhooks: { documentChanged: {} } }), "supported-content"],
    ["OperationWithoutScope", (draft) => Object.assign(getOperation(draft), { security: [] }), "operation-security"],
    ["OperationWithoutForbidden", removeResponse(DOCUMENT_PATH, 403), "operation-responses"],
    [
      "ExampleOutsideSchema",
      (draft) => Object.assign(getSchemas(draft).Document?.properties?.id ?? {}, { type: "integer" }),
      "example-conformance",
    ],
  ])("admitContract_%s_BlocksContent", async (_case, change, rule) => {
    const candidate = await propose(change);

    expect(await admit({ candidate })).toContain(`blocked:${rule}`);
  });

  it.each([
    ["Account", "cuenta 123456789012"],
    ["ResourceName", "arn:aws:s3:::bucket"],
    ["Host", "abc.execute-api.us-east-1.amazonaws.com"],
    ["TaxIdentifier", "1790012345001"],
    ["AccessKeyNumber", "7".repeat(49)],
    ["Email", "persona@empresa.ec"],
    ["AccessKey", `AKIA${"A".repeat(16)}`],
  ])("admitContract_PrivateDataWith%s_BlocksWithoutRepeatingIt", async (_case, text) => {
    const candidate = await propose((draft) => Object.assign(getOperation(draft), { description: text }));

    const findings = await admitContract({ candidate, published: null, restored: null, decision: null }, comparator);

    expect(findings.map(({ rule }) => rule)).toContain("private-data");
    expect(JSON.stringify(findings)).not.toContain(text);
  });

  it("admitContract_UnknownExtension_OnlyNotifies", async () => {
    const candidate = await propose((draft) => Object.assign(getOperation(draft), { "x-codelabs-other": true }));

    expect(await admit({ candidate })).toEqual(["notice:known-extensions"]);
  });
});
