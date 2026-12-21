import type { SimulatedResponse } from "@/simulation/simulated-response";
import { CodeSurface } from "../code-block/code-surface";
import { NextStep } from "./next-step";
import { REQUEST_CONSOLE_COPY } from "./request-console-copy";
import { ResponseStatus } from "./response-status";
import { ViolationList } from "./violation-list";

const INDENT = 2;

type ResponsePanelProps = {
  readonly response: SimulatedResponse;
  readonly operationUrls: Readonly<Record<string, string>>;
};

export const ResponsePanel = ({ response, operationUrls }: ResponsePanelProps) => (
  <div className="space-y-3">
    {response.violations.length === 0 ? null : <ViolationList violations={response.violations} />}
    <CodeSurface
      label={REQUEST_CONSOLE_COPY.response}
      header={<ResponseStatus status={response.status} />}
      syntax="json"
      code={JSON.stringify(response.body, null, INDENT)}
    />
    <dl aria-label={REQUEST_CONSOLE_COPY.headers} className="space-y-1 px-1 font-mono text-xs">
      {Object.entries(response.headers).map(([name, value]) => (
        <div key={name} className="flex flex-wrap gap-x-2">
          <dt className="text-fd-muted-foreground">{name}:</dt>
          <dd className="break-all">{value}</dd>
        </div>
      ))}
    </dl>
    <NextStep url={response.next === null ? undefined : operationUrls[response.next.operation]} />
  </div>
);
