import type { ReactNode } from "react";
import { CodeBlock } from "./code-block";
import { CopyButton } from "./copy-button";

type CodeSurfaceProps = {
  readonly label: string;
  readonly header: ReactNode;
  readonly syntax: string;
  readonly code: string;
};

export const CodeSurface = ({ label, header, syntax, code }: CodeSurfaceProps) => (
  <section aria-label={label} className="dark overflow-hidden rounded-xl border bg-code-surface text-fd-foreground">
    <div className="flex min-h-11 items-center justify-between gap-3 border-b px-3">
      {header}
      <CopyButton text={code} />
    </div>
    <CodeBlock
      lang={syntax}
      code={code}
      codeblock={{
        allowCopy: false,
        className: "my-0 rounded-none border-0 bg-transparent shadow-none",
        viewportProps: { className: "max-h-72", tabIndex: 0, role: "region", "aria-label": label },
      }}
    />
  </section>
);
