import { useSyncExternalStore } from "react";
import type { PublicOperation } from "@/contract/public-operation";
import { scenarioLocation } from "./scenario-location";

export const useLinkedScenario = ({ scenarios }: PublicOperation) => {
  const { subscribe, read, readOnServer } = scenarioLocation;
  const requested = useSyncExternalStore(subscribe, read, readOnServer);
  return scenarios.find(({ id }) => id === requested) ?? scenarios[0];
};
