import type { PublicOperation } from "../contract/public-operation";
import type { RequestDraft } from "./request-draft";

const INDENT = 2;

export const createRequestDraft = (operation: PublicOperation, exampleName?: string): RequestDraft => {
  const examples = operation.requestBody?.examples ?? [];
  const example = examples.find(({ name }) => name === exampleName) ?? examples[0];
  return { parameters: {}, body: example === undefined ? "" : JSON.stringify(example.value, null, INDENT) };
};
