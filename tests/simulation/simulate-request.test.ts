import { afterEach, describe, expect, it, vi } from "vitest";
import { loadContract } from "@/contract/load-contract";
import { createRequestDraft } from "@/request/create-request-draft";
import { simulateRequest } from "@/simulation/simulate-request";
import { createSource, readProvisionalDocument } from "../support/contract-fixture";

const { operations } = await loadContract(createSource(readProvisionalDocument()), "provisional");
const cases = operations.flatMap((operation) =>
  operation.scenarios.map((scenario) => ({ name: `${operation.id}/${scenario.id}`, operation, scenario })),
);

afterEach(() => vi.unstubAllGlobals());

describe("simulateRequest", () => {
  it.each(cases)("simulateRequest_ $name _ReturnsDeclaredResponseWithoutNetwork", ({ operation, scenario }) => {
    const network = vi.fn();
    vi.stubGlobal("fetch", network);

    const response = simulateRequest(operation, createRequestDraft(operation, scenario.request), scenario);

    expect(response).toMatchObject({ status: scenario.status, violations: [], headers: scenario.headers ?? {} });
    expect(response.body).not.toBeNull();
    expect(network).not.toHaveBeenCalled();
  });

  it("simulateRequest_MalformedBody_ReturnsBadRequest", () => {
    const [first] = cases;
    if (first === undefined) throw new Error("Missing scenario");

    const response = simulateRequest(first.operation, { parameters: {}, body: "{" }, first.scenario);

    expect(response).toMatchObject({ status: 400, violations: [{ location: "#", keyword: "json" }] });
  });

  it.each([
    ["AboveMaximum", { limit: "500" }, 400, [{ location: "#/limit", keyword: "maximum" }]],
    ["NotANumber", { limit: "diez" }, 400, [{ location: "#/limit", keyword: "type" }]],
    ["WithinRange", { limit: "50" }, 200, []],
    ["Empty", { limit: "" }, 200, []],
  ])("simulateRequest_ParameterIs%s_ReturnsMatchingStatus", (_case, parameters, status, violations) => {
    const sample = cases.find(({ name }) => name === "listChanges/page");
    if (sample === undefined) throw new Error("Missing scenario");

    const response = simulateRequest(sample.operation, { parameters, body: "" }, sample.scenario);

    expect(response).toMatchObject({ status, violations });
  });

  it("scenarios_EveryResponseExample_CanBeSimulated", () => {
    const examples = operations.flatMap(({ id, responses }) =>
      responses.flatMap(({ status, body }) => (body?.examples ?? []).map(({ name }) => `${id}/${status}/${name}`)),
    );
    const simulated = new Set(cases.map(({ operation, scenario }) => `${operation.id}/${scenario.status}/${scenario.example}`));

    expect(examples.filter((example) => !simulated.has(example))).toEqual([]);
  });
});
