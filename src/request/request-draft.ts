export interface RequestDraft {
  readonly parameters: Readonly<Record<string, string>>;
  readonly body: string;
}
