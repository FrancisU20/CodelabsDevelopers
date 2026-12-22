import type { Scenario } from "@/contract/scenario";
import { REQUEST_CONSOLE_COPY } from "./request-console-copy";
import type { SelectOption } from "./select-option";

const FIRST_ERROR = 400;

const createGroup = (scenarios: readonly Scenario[], group: string): SelectOption[] =>
  scenarios.map(({ id, title, status }) => ({ value: id, label: `${status} · ${title}`, group }));

export const createScenarioOptions = (scenarios: readonly Scenario[]): SelectOption[] => [
  ...createGroup(
    scenarios.filter(({ status }) => status < FIRST_ERROR),
    REQUEST_CONSOLE_COPY.successes,
  ),
  ...createGroup(
    scenarios
      .filter(({ status }) => status >= FIRST_ERROR)
      .toSorted((first, second) => first.status - second.status),
    REQUEST_CONSOLE_COPY.errors,
  ),
];
