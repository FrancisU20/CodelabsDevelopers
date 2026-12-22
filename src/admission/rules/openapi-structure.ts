import { Validator } from "@seriousme/openapi-schema-validator";
import type { ContractRule } from "../contract-rule";

const describeError = ({ instancePath = "", message = "is invalid" }) => `${instancePath || "/"} ${message}`;

export const openapiStructure: ContractRule = {
  id: "openapi-structure",
  isBlocking: true,
  inspect: async ({ document }) => {
    const { valid, errors = "The document is invalid" } = await new Validator().validate({ ...document });
    if (valid) return [];
    return typeof errors === "string" ? [errors] : errors.map(describeError);
  },
};
