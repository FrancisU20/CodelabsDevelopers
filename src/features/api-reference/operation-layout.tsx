import { type ReactNode, use } from "react";
import { RequestConsole } from "../request-console/request-console";
import { OperationContext } from "./operation-context";

type OperationLayoutProps = {
  readonly description: ReactNode;
  readonly endpoint: ReactNode;
  readonly children: ReactNode;
};

export const OperationLayout = ({ description, endpoint, children }: OperationLayoutProps) => {
  const view = use(OperationContext);
  return (
    <div className="grid gap-8 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
      <div className="min-w-0 space-y-4">
        {description}
        {endpoint}
        {children}
      </div>
      <aside className="min-w-0 @4xl:sticky @4xl:top-6 @4xl:self-start">
        {view === null ? null : <RequestConsole key={view.operation.id} {...view} />}
      </aside>
    </div>
  );
};
