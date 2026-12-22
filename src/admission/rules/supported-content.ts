import { HTTP_METHODS } from "../../contract/http-method";
import type { ContractRule } from "../contract-rule";

const SUPPORTED_METHODS: readonly string[] = HTTP_METHODS;

export const supportedContent: ContractRule = {
  id: "supported-content",
  isBlocking: true,
  inspect: ({ document }) => [
    ...("webhooks" in document ? ["#/webhooks is not supported by the portal"] : []),
    ...Object.entries(document.paths).flatMap(([path, item]) =>
      Object.keys(item)
        .filter((key) => !SUPPORTED_METHODS.includes(key))
        .map((key) => `${path} declares ${key}, which the portal does not read`),
    ),
  ],
};
