import type { PublicOperation } from "@/contract/public-operation";
import type { RequestDraft } from "@/request/request-draft";
import { BodyEditor } from "./body-editor";
import { ParameterFields } from "./parameter-fields";
import { REQUEST_CONSOLE_COPY } from "./request-console-copy";

type RequestEditorProps = {
  readonly operation: PublicOperation;
  readonly draft: RequestDraft;
  readonly onParameterChange: (name: string, value: string) => void;
  readonly onBodyChange: (body: string) => void;
};

export const RequestEditor = ({ operation, draft, onParameterChange, onBodyChange }: RequestEditorProps) => (
  <details className="rounded-md border bg-fd-background">
    <summary className="min-h-9 cursor-pointer px-3 py-2 text-sm font-medium">{REQUEST_CONSOLE_COPY.edit}</summary>
    <div className="space-y-4 border-t p-3">
      {operation.parameters.length === 0 ? null : (
        <ParameterFields parameters={operation.parameters} draft={draft} onChange={onParameterChange} />
      )}
      {operation.requestBody === null ? null : <BodyEditor value={draft.body} onChange={onBodyChange} />}
    </div>
  </details>
);
