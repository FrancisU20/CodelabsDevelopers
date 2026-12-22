import type { OperationBody } from "../../contract/operation-body";
import type { PublicOperation } from "../../contract/public-operation";
import { findViolations } from "../../simulation/find-violations";
import type { ContractRule } from "../contract-rule";

const listInvalidExamples = (body: OperationBody | null): string[] =>
  (body?.examples ?? []).flatMap(({ name, value }) =>
    body !== null && findViolations(body, JSON.stringify(value)).length > 0 ? [name] : [],
  );

const listBodies = ({ requestBody, responses }: PublicOperation) => [requestBody, ...responses.map(({ body }) => body)];

export const exampleConformance: ContractRule = {
  id: "example-conformance",
  isBlocking: true,
  inspect: ({ operations }) =>
    operations.flatMap((operation) =>
      listBodies(operation)
        .flatMap(listInvalidExamples)
        .map((name) => `${operation.id} example ${name} does not match its schema`),
    ),
};
