import type { PublicOperation } from "@/contract/public-operation";
import { createHttpRequest } from "@/request/create-http-request";
import { CodePanel } from "./code-panel";
import { ConsoleActions } from "./console-actions";
import { createScenarioOptions } from "./create-scenario-options";
import { REQUEST_CONSOLE_COPY } from "./request-console-copy";
import { RequestEditor } from "./request-editor";
import { ResponsePanel } from "./response-panel";
import { SelectField } from "./select-field";
import { useRequestConsole } from "./use-request-console";

type RequestConsoleProps = {
  readonly operation: PublicOperation;
  readonly operationUrls: Readonly<Record<string, string>>;
};

export const RequestConsole = ({ operation, operationUrls }: RequestConsoleProps) => {
  const { draft, scenario, response, ...actions } = useRequestConsole(operation);
  return (
    <div className="not-prose space-y-4">
      <CodePanel request={createHttpRequest(operation, draft)} />
      <section aria-label={REQUEST_CONSOLE_COPY.simulator} className="space-y-3 rounded-xl border bg-fd-card p-4">
        <SelectField
          label={REQUEST_CONSOLE_COPY.scenario}
          value={scenario?.id ?? ""}
          options={createScenarioOptions(operation.scenarios)}
          onChange={actions.selectScenario}
        />
        <RequestEditor
          operation={operation}
          draft={draft}
          onParameterChange={actions.setParameter}
          onBodyChange={actions.setBody}
        />
        <ConsoleActions onRun={actions.run} onReset={actions.reset} />
        <p className="text-xs text-fd-muted-foreground">{REQUEST_CONSOLE_COPY.notice}</p>
      </section>
      <div aria-live="polite">
        {response === null ? null : <ResponsePanel response={response} operationUrls={operationUrls} />}
      </div>
    </div>
  );
};
