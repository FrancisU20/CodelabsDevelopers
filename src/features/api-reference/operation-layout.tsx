import { type ReactNode, use } from "react";
import { RequestConsole } from "../request-console/request-console";
import { OperationContext } from "./operation-context";
import { PreviewNotice } from "./preview-notice";

type OperationLayoutProps = {
  readonly description: ReactNode;
  readonly endpoint: ReactNode;
  readonly children: ReactNode;
};

export const OperationLayout = ({ description, endpoint, children }: OperationLayoutProps) => {
  const view = use(OperationContext);
  if (view === null) return null;
  return (
    <div className="grid gap-x-10 gap-y-8 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,27rem)]">
      <div className="min-w-0 space-y-4">
        {description}
        {endpoint}
        <PreviewNotice availability={view.operation.availability} />
      </div>
      <aside
        aria-label={view.operation.title}
        className="min-w-0 @4xl:sticky @4xl:top-6 @4xl:col-start-2 @4xl:row-span-2 @4xl:row-start-1 @4xl:max-h-[calc(100dvh-3rem)] @4xl:self-start @4xl:overflow-y-auto"
      >
        <RequestConsole key={view.operation.id} {...view} />
      </aside>
      <div className="min-w-0 space-y-4 @4xl:row-start-2">{children}</div>
    </div>
  );
};
