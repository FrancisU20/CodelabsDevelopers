import { useState } from "react";
import type { PublicOperation } from "@/contract/public-operation";
import { createRequestDraft } from "@/request/create-request-draft";
import type { RequestDraft } from "@/request/request-draft";
import type { SimulatedResponse } from "@/simulation/simulated-response";
import { simulateRequest } from "@/simulation/simulate-request";
import { scenarioLocation } from "./scenario-location";
import { useLinkedScenario } from "./use-linked-scenario";

const NO_EDITS: Partial<RequestDraft> = {};

export const useRequestConsole = (operation: PublicOperation) => {
  const scenario = useLinkedScenario(operation);
  const [edits, setEdits] = useState(NO_EDITS);
  const [response, setResponse] = useState<SimulatedResponse | null>(null);
  const draft = { ...createRequestDraft(operation, scenario?.request), ...edits };

  const edit = (change: Partial<RequestDraft>) => {
    setEdits((current) => ({ ...current, ...change }));
    setResponse(null);
  };

  return {
    draft,
    scenario,
    response,
    selectScenario: (id: string) => {
      const selected = operation.scenarios.find((entry) => entry.id === id);
      if (selected?.request !== undefined) setEdits(({ parameters = {} }) => ({ parameters }));
      setResponse(null);
      scenarioLocation.write(id);
    },
    reset: () => {
      setEdits(NO_EDITS);
      setResponse(null);
    },
    setParameter: (name: string, value: string) => edit({ parameters: { ...draft.parameters, [name]: value } }),
    setBody: (body: string) => edit({ body }),
    run: () => setResponse(scenario === undefined ? null : simulateRequest(operation, draft, scenario)),
  };
};
