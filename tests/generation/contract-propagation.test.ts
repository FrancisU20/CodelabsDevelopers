import { describe, expect, it } from "vitest";
import { loadContract } from "@/contract/load-contract";
import { CODE_GENERATORS } from "@/generation/code/code-generators";
import { createPostmanCollection } from "@/generation/postman/create-postman-collection";
import { createHttpRequest } from "@/request/create-http-request";
import { createRequestDraft } from "@/request/create-request-draft";
import { simulateRequest } from "@/simulation/simulate-request";
import { ADDED_FIELD, ADDED_OPERATION, createExtendedDocument, createSource } from "../support/contract-fixture";

const contract = await loadContract(createSource(createExtendedDocument()), "provisional");
const findOperation = (operationId: string) => {
  const operation = contract.operations.find(({ id }) => id === operationId);
  if (operation === undefined) throw new Error(`Missing ${operationId}`);
  return operation;
};

describe("contract propagation", () => {
  it.each(CODE_GENERATORS)("generate_AddedOperation_AppearsIn $label", ({ generate }) => {
    const operation = findOperation(ADDED_OPERATION);

    expect(generate(createHttpRequest(operation, createRequestDraft(operation)))).toContain("/v1/service-notice");
  });

  it("createPostmanCollection_AddedOperation_IsIncluded", () => {
    const items = createPostmanCollection(contract).item.flatMap(({ item }) => item);

    expect(items.map(({ name }) => name)).toContain("Consultar aviso de servicio");
  });

  it("createPostmanCollection_AnyContract_HasNoCredentialsAndInheritsTheToken", () => {
    const { auth, item, variable } = createPostmanCollection(contract);
    const [authentication, ...groups] = item;
    const operationRequests = groups.flatMap((group) => group.item).map(({ request }) => request);

    expect(variable.filter(({ value }) => value !== "").map(({ key }) => key)).toEqual(["IDEMPOTENCY_KEY"]);
    expect(variable.filter(({ description }) => description === "")).toEqual([]);
    expect(auth).toEqual({ type: "bearer", bearer: [{ key: "token", value: "{{ACCESS_TOKEN}}", type: "string" }] });
    expect(authentication?.item[0]?.request.auth?.type).toBe("basic");
    expect(operationRequests.flatMap(({ header }) => header).filter(({ key }) => key === "Authorization")).toEqual([]);
  });

  it("simulateRequest_AddedField_IsValidated", () => {
    const operation = findOperation("createInvoice");
    const [scenario] = operation.scenarios;
    if (scenario === undefined) throw new Error("Missing scenario");
    const draft = createRequestDraft(operation);
    const body = JSON.stringify({ ...JSON.parse(draft.body), [ADDED_FIELD]: 7 });

    const { status, violations } = simulateRequest(operation, { ...draft, body }, scenario);

    expect(status).toBe(400);
    expect(violations).toEqual([{ location: `#/${ADDED_FIELD}`, keyword: "type" }]);
  });
});
