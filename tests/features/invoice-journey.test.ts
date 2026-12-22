import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { INVOICE_JOURNEY_STEPS } from "@/features/overview/invoice-journey-steps";

test("invoiceJourney_EveryStatus_ExistsInTheContract", () => {
  const { components } = JSON.parse(readFileSync("contract/provisional/openapi.json", "utf8")) as {
    components: { schemas: { FiscalStatus: { enum: string[] } } };
  };

  expect(components.schemas.FiscalStatus.enum).toEqual(
    expect.arrayContaining(INVOICE_JOURNEY_STEPS.map(({ status }) => status)),
  );
});
