import { expect, it } from "vitest";
import { loadContract } from "@/contract/load-contract";
import { createOperationIndex } from "@/features/api-reference/create-operation-index";
import { listResponseHeaders } from "@/features/api-reference/list-response-headers";
import { createSource, readProvisionalDocument } from "../support/contract-fixture";

const readOperation = async (operationId: string) => {
  const { operations } = await loadContract(createSource(readProvisionalDocument()), "provisional");
  const operation = operations.find(({ id }) => id === operationId);
  if (operation === undefined) throw new Error(operationId);
  return operation;
};

it("listResponseHeaders_CreateInvoice_ReturnsHeadersWithTheirStatuses", async () => {
  const headers = listResponseHeaders(await readOperation("createInvoice"));

  expect(headers.map(({ term, statuses }) => [term, statuses])).toEqual([
    ["Location", [202]],
    ["Idempotent-Replay", [202]],
    ["Retry-After", [409]],
  ]);
});

it.each([
  ["createInvoice", undefined, "Idempotency-Key"],
  ["createInvoice", "request-body", "codigoPorcentaje"],
  ["createInvoice", "response-headers", "Retry-After"],
  ["createInvoice", "errors", "BUSINESS_KEY_CONFLICT"],
  ["listChanges", "response-body", "missingSequential"],
])("createOperationIndex_%s_%s_Includes%s", async (operationId, heading, name) => {
  const { contents } = createOperationIndex(await readOperation(operationId));

  expect(contents.some((entry) => entry.heading === heading && entry.content.startsWith(name))).toBe(true);
});
