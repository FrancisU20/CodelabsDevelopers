import { CodeBlock } from "../code-block/code-block";
import type { SimulatedResponse } from "@/simulation/simulated-response";
import { NextStep } from "./next-step";
import { REQUEST_CONSOLE_COPY } from "./request-console-copy";
import { describeViolation } from "./violation-copy";

const INDENT = 2;

const formatHeaders = (headers: SimulatedResponse["headers"]): string =>
  Object.entries(headers)
    .map(([name, value]) => `${name}: ${value}`)
    .join("\n");

type ResponseDetailProps = {
  readonly response: SimulatedResponse;
  readonly operationUrls: Readonly<Record<string, string>>;
};

const ResponseDetail = ({ response, operationUrls }: ResponseDetailProps) => (
  <>
    <p className="font-mono text-sm font-semibold">HTTP {response.status}</p>
    {response.violations.length === 0 ? null : (
      <div className="text-sm">
        <p>{REQUEST_CONSOLE_COPY.invalidBody}</p>
        <ul className="mt-1 list-disc ps-5">
          {[...new Set(response.violations.map(describeViolation))].map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
      </div>
    )}
    <CodeBlock lang="json" code={JSON.stringify(response.body, null, INDENT)} />
    <CodeBlock lang="http" code={formatHeaders(response.headers)} codeblock={{ title: REQUEST_CONSOLE_COPY.headers }} />
    <NextStep url={response.next === null ? undefined : operationUrls[response.next.operation]} />
  </>
);

type ResponsePanelProps = Omit<ResponseDetailProps, "response"> & { readonly response: SimulatedResponse | null };

export const ResponsePanel = ({ response, operationUrls }: ResponsePanelProps) => (
  <section aria-label={REQUEST_CONSOLE_COPY.response} aria-live="polite" className="space-y-2 border-t pt-4">
    <h2 className="text-sm font-medium">{REQUEST_CONSOLE_COPY.response}</h2>
    {response === null ? (
      <p className="text-sm text-fd-muted-foreground">{REQUEST_CONSOLE_COPY.waiting}</p>
    ) : (
      <ResponseDetail response={response} operationUrls={operationUrls} />
    )}
  </section>
);
