import type { OperationBody } from "@/contract/operation-body";
import { listSchemaFields } from "@/contract/list-schema-fields";
import type { PublicOperation } from "@/contract/public-operation";
import { listDocumentedErrors } from "../error-catalog/list-documented-errors";
import { stripCodeMarks } from "../shell/strip-code-marks";
import { listResponseHeaders } from "./list-response-headers";
import { OPERATION_SECTIONS } from "./operation-sections";

type IndexEntry = { readonly name: string; readonly description: string };

const LAST_SUCCESS = 299;

const listFields = (body: OperationBody | null | undefined) => (body ? listSchemaFields(body) : []);

const describe = ({ name, description }: IndexEntry): string =>
  description === "" ? name : `${name}: ${stripCodeMarks(description)}`;

const readEntries = (operation: PublicOperation) => ({
  parameters: operation.parameters,
  requestBody: listFields(operation.requestBody),
  responseBody: listFields(operation.responses.find(({ status }) => status <= LAST_SUCCESS)?.body),
  responseHeaders: listResponseHeaders(operation).map(({ term, description }) => ({ name: term, description })),
  errors: listDocumentedErrors([operation]).map(({ term, description }) => ({ name: term, description })),
});

export const createOperationIndex = (operation: PublicOperation) => {
  const { parameters, ...sections } = readEntries(operation);
  const populated = Object.entries(sections)
    .filter(([, entries]) => entries.length > 0)
    .map(([key, entries]) => ({ ...OPERATION_SECTIONS[key as keyof typeof OPERATION_SECTIONS], entries }));
  return {
    headings: populated.map(({ id, title }) => ({ id, content: title })),
    contents: [
      ...parameters.map((parameter) => ({ heading: undefined, content: describe(parameter) })),
      ...populated.flatMap(({ id, entries }) =>
        entries.map((entry) => ({ heading: id, content: describe(entry) })),
      ),
    ],
  };
};
