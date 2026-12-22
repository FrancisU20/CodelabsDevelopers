const STORAGE_KEY = "codelabs-developers-language";
const listeners = new Set<() => void>();

export const languagePreference = {
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  read: () => localStorage.getItem(STORAGE_KEY),
  readOnServer: () => null,
  write: (language: string) => {
    localStorage.setItem(STORAGE_KEY, language);
    listeners.forEach((notify) => notify());
  },
};
