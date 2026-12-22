import Link from "fumadocs-core/link";
import type { PublicOperation } from "@/contract/public-operation";

type OperationIndexProps = {
  readonly operations: readonly PublicOperation[];
  readonly operationUrls: Readonly<Record<string, string>>;
};

export const OperationIndex = ({ operations, operationUrls }: OperationIndexProps) => (
  <ul className="not-prose my-6 divide-y border-y">
    {operations.map(({ id, title, method, path }) => (
      <li key={id}>
        <Link
          href={operationUrls[id]}
          className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-2 py-3 transition-colors hover:bg-fd-card"
        >
          <span className="min-w-56 flex-1 font-medium">{title}</span>
          <code className="font-mono text-xs break-all text-fd-muted-foreground">
            {method.toUpperCase()} {path}
          </code>
        </Link>
      </li>
    ))}
  </ul>
);
