import Link from "fumadocs-core/link";
import type { ScenarioLink } from "@/contract/scenario-link";
import { REQUEST_CONSOLE_COPY } from "./request-console-copy";
import { createScenarioUrl } from "./scenario-location";

type NextStepProps = {
  readonly next: ScenarioLink | null;
  readonly operationUrls: Readonly<Record<string, string>>;
};

export const NextStep = ({ next, operationUrls }: NextStepProps) => {
  const url = next === null ? undefined : operationUrls[next.operation];
  if (next === null || url === undefined) return null;
  return (
    <Link
      href={createScenarioUrl(url, next.scenario)}
      className="inline-block px-1 text-sm font-medium text-brand-text underline underline-offset-4"
    >
      {REQUEST_CONSOLE_COPY.next}
    </Link>
  );
};
