import { type ReactNode, use } from "react";
import { listDocumentedErrors } from "../error-catalog/list-documented-errors";
import { RequestConsole } from "../request-console/request-console";
import { listResponseHeaders } from "./list-response-headers";
import { OperationContext } from "./operation-context";
import { OPERATION_SECTIONS } from "./operation-sections";
import { PreviewNotice } from "./preview-notice";
import { ReferenceSection } from "./reference-section";
import { RelatedGuides } from "./related-guides";

type OperationLayoutProps = {
  readonly summary: ReactNode;
  readonly children: ReactNode;
};

export const OperationLayout = ({ summary, children }: OperationLayoutProps) => {
  const view = use(OperationContext);
  if (view === null) return null;
  const { operation, operationUrls, guides } = view;
  return (
    <div className="grid gap-x-10 gap-y-8 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,27rem)]">
      <div className="min-w-0 space-y-4">
        {summary}
        <PreviewNotice availability={operation.availability} />
        <RelatedGuides guides={guides} />
      </div>
      <aside
        aria-label={operation.title}
        className="min-w-0 @4xl:sticky @4xl:top-6 @4xl:col-start-2 @4xl:row-span-2 @4xl:row-start-1 @4xl:max-h-[calc(100dvh-3rem)] @4xl:self-start @4xl:overflow-y-auto"
      >
        <RequestConsole key={operation.id} operation={operation} operationUrls={operationUrls} />
      </aside>
      <div className="min-w-0 space-y-4 @4xl:row-start-2">
        {children}
        <ReferenceSection {...OPERATION_SECTIONS.responseHeaders} entries={listResponseHeaders(operation)} />
        <ReferenceSection {...OPERATION_SECTIONS.errors} entries={listDocumentedErrors([operation])} />
      </div>
    </div>
  );
};
