import type { PublicOperation } from "@/contract/public-operation";
import { ERROR_GUIDANCE } from "./error-guidance";
import { listDocumentedErrors } from "./list-documented-errors";

const FALLBACK = "Consulta la operación en la referencia.";

export const ErrorCatalog = ({ operations }: { readonly operations: readonly PublicOperation[] }) => (
  <dl className="not-prose my-6 divide-y border-y">
    {listDocumentedErrors(operations).map(({ code, statuses }) => (
      <div key={code} id={code.toLowerCase()} className="scroll-mt-20 px-2 py-3">
        <dt className="flex flex-wrap items-baseline gap-x-3">
          <code className="font-mono text-sm font-medium break-all">{code}</code>
          <span className="font-mono text-xs text-fd-muted-foreground">HTTP {statuses.join(", ")}</span>
        </dt>
        <dd className="mt-1 text-sm text-fd-muted-foreground">{ERROR_GUIDANCE[code] ?? FALLBACK}</dd>
      </div>
    ))}
  </dl>
);
