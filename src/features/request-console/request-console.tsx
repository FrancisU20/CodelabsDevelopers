import type { PublicOperation } from "@/contract/public-operation";
import { createHttpRequest } from "@/request/create-http-request";
import { BodyEditor } from "./body-editor";
import { CodePanel } from "./code-panel";
import { ConsoleActions } from "./console-actions";
import { LabelledSelect } from "./labelled-select";
import { ParameterFields } from "./parameter-fields";
import { REQUEST_CONSOLE_COPY } from "./request-console-copy";
import { ResponsePanel } from "./response-panel";
import { useRequestConsole } from "./use-request-console";

type RequestConsoleProps = {
  readonly operation: PublicOperation;
  readonly operationUrls: Readonly<Record<string, string>>;
};

export const RequestConsole = ({ operation, operationUrls }: RequestConsoleProps) => {
  const console = useRequestConsole(operation);
  const scenarios = operation.scenarios.map(({ id, title }) => ({ value: id, label: title }));
  return (
    <div className="not-prose space-y-4 rounded-xl border bg-fd-card p-4">
      <p className="text-xs text-fd-muted-foreground">{REQUEST_CONSOLE_COPY.notice}</p>
      <LabelledSelect
        label={REQUEST_CONSOLE_COPY.scenario}
        value={console.scenario?.id ?? ""}
        options={scenarios}
        onChange={console.selectScenario}
      />
      <CodePanel request={createHttpRequest(operation, console.draft)} />
      <ParameterFields parameters={operation.parameters} draft={console.draft} onChange={console.setParameter} />
      {operation.requestBody === null ? null : <BodyEditor value={console.draft.body} onChange={console.setBody} />}
      <ConsoleActions onRun={console.run} onReset={console.reset} />
      <ResponsePanel response={console.response} operationUrls={operationUrls} />
    </div>
  );
};
