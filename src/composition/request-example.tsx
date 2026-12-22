import { CodePanel } from "@/features/request-console/code-panel";
import { createHttpRequest } from "@/request/create-http-request";
import { createRequestDraft } from "@/request/create-request-draft";
import { contract } from "./contract";

type RequestExampleProps = { readonly operation: string; readonly example?: string };

export const RequestExample = ({ operation: id, example }: RequestExampleProps) => {
  const operation = contract.operations.find((entry) => entry.id === id);
  if (operation === undefined) throw new Error(`Unknown operation ${id}`);
  if (example !== undefined && !operation.requestBody?.examples.some(({ name }) => name === example)) {
    throw new Error(`Unknown example ${id}/${example}`);
  }
  return (
    <div className="not-prose my-6">
      <CodePanel request={createHttpRequest(operation, createRequestDraft(operation, example))} />
    </div>
  );
};
