import { useState } from "react";
import type { PublicOperation } from "@/contract/public-operation";
import { createRequestDraft } from "@/request/create-request-draft";
import type { SimulatedResponse } from "@/simulation/simulated-response";
import { simulateRequest } from "@/simulation/simulate-request";

export const useRequestConsole = (operation: PublicOperation) => {
  const initial = operation.scenarios[0];
  const [scenario, setScenario] = useState(initial);
  const [draft, setDraft] = useState(() => createRequestDraft(operation, initial?.request));
  const [response, setResponse] = useState<SimulatedResponse | null>(null);

  const selectScenario = (id: string) => {
    const selected = operation.scenarios.find((entry) => entry.id === id);
    setScenario(selected);
    setResponse(null);
    if (selected?.request !== undefined) {
      setDraft(({ parameters }) => ({ ...createRequestDraft(operation, selected.request), parameters }));
    }
  };

  return {
    draft,
    scenario,
    response,
    selectScenario,
    reset: () => {
      setDraft(createRequestDraft(operation, scenario?.request));
      setResponse(null);
    },
    setParameter: (name: string, value: string) =>
      setDraft((current) => ({ ...current, parameters: { ...current.parameters, [name]: value } })),
    setBody: (body: string) => setDraft((current) => ({ ...current, body })),
    run: () => setResponse(scenario === undefined ? null : simulateRequest(operation, draft, scenario)),
  };
};
