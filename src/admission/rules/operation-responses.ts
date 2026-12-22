import type { PublicOperation } from "../../contract/public-operation";
import type { ContractRule } from "../contract-rule";

const REQUIRED_ERRORS = [401, 403];
const FIRST_ERROR = 400;

const describeGaps = ({ id, responses, scenarios }: PublicOperation): string[] => {
  const withoutExample = responses.filter(({ body }) => body !== null && body.examples.length === 0);
  const missingErrors = REQUIRED_ERRORS.filter((code) => !responses.some(({ status }) => status === code));
  return [
    ...withoutExample.map(({ status }) => `${id} has no example for ${status}`),
    ...missingErrors.map((status) => `${id} does not document ${status}`),
    ...(scenarios.some(({ status }) => status < FIRST_ERROR) ? [] : [`${id} has no successful scenario`]),
  ];
};

export const operationResponses: ContractRule = {
  id: "operation-responses",
  isBlocking: true,
  inspect: ({ operations }) => operations.flatMap(describeGaps),
};
