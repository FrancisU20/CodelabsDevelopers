const PARAMETER = "escenario";
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

export const createScenarioUrl = (path: string, scenario: string): string =>
  `${path}?${new URLSearchParams({ [PARAMETER]: scenario }).toString()}`;

export const scenarioLocation = {
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    window.addEventListener("popstate", listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("popstate", listener);
    };
  },
  read: () => new URLSearchParams(window.location.search).get(PARAMETER),
  readOnServer: () => null,
  write: (scenario: string) => {
    window.history.replaceState(window.history.state, "", createScenarioUrl(window.location.pathname, scenario));
    notify();
  },
};
