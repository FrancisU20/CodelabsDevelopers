import type { Violation } from "@/simulation/violation";
import { REQUEST_CONSOLE_COPY } from "./request-console-copy";
import { describeViolation } from "./violation-copy";

export const ViolationList = ({ violations }: { readonly violations: readonly Violation[] }) => (
  <div className="rounded-xl border bg-fd-card p-4 text-sm">
    <p>{REQUEST_CONSOLE_COPY.invalidRequest}</p>
    <ul className="mt-2 list-disc space-y-1 ps-5">
      {[...new Set(violations.map(describeViolation))].map((text) => (
        <li key={text}>{text}</li>
      ))}
    </ul>
  </div>
);
