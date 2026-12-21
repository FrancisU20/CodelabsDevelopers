import type { ContractBundle } from "../../contract/contract-bundle";
import { createHttpRequest } from "../../request/create-http-request";
import { createRequestDraft } from "../../request/create-request-draft";
import { listVariables } from "../../request/list-variables";
import { createPostmanItem } from "./create-postman-item";
import type { PostmanCollection } from "./postman-collection";

const POSTMAN_SCHEMA = "https://schema.getpostman.com/json/collection/v2.1.0/collection.json";

export const createPostmanCollection = ({ document, operations }: ContractBundle): PostmanCollection => {
  const variables = operations.flatMap((operation) =>
    listVariables(createHttpRequest(operation, createRequestDraft(operation))),
  );
  const tags = [...new Set(operations.map(({ tag }) => tag))];
  return {
    info: { name: document.info.title, version: document.info.version, schema: POSTMAN_SCHEMA },
    variable: [...new Set(variables)].map((key) => ({ key, value: "" })),
    item: tags.map((name) => ({
      name,
      item: operations.filter(({ tag }) => tag === name).map(createPostmanItem),
    })),
  };
};
