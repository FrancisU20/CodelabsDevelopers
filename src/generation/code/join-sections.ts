export const joinSections = (sections: readonly (string | null)[]): string =>
  sections.filter((section) => section !== null).join("\n\n");
