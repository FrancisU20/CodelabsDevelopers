import type { ReferenceEntry } from "./reference-entry";

export const ReferenceList = ({ entries }: { readonly entries: readonly ReferenceEntry[] }) => (
  <dl className="not-prose divide-y border-y">
    {entries.map(({ term, statuses, description }) => (
      <div key={term} id={term.toLowerCase()} className="scroll-mt-20 px-2 py-3">
        <dt className="flex flex-wrap items-baseline gap-x-3">
          <code className="font-mono text-sm font-medium break-all">{term}</code>
          <span className="font-mono text-xs text-fd-muted-foreground">HTTP {statuses.join(", ")}</span>
        </dt>
        <dd className="mt-1 text-sm text-fd-muted-foreground">{description}</dd>
      </div>
    ))}
  </dl>
);
