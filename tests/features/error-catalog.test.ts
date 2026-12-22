import { expect, test } from "vitest";
import { loadContract } from "@/contract/load-contract";
import { ERROR_GUIDANCE } from "@/features/error-catalog/error-guidance";
import { listDocumentedErrors } from "@/features/error-catalog/list-documented-errors";
import { createSource, readProvisionalDocument } from "../support/contract-fixture";

test("errorCatalog_EveryContractCode_HasGuidance", async () => {
  const { operations } = await loadContract(createSource(readProvisionalDocument()), "provisional");

  expect(listDocumentedErrors(operations).map(({ term }) => term).sort()).toEqual(Object.keys(ERROR_GUIDANCE).sort());
});
