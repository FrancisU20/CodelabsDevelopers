export interface OasdiffChange {
  readonly id: string;
  readonly text: string;
  readonly operation?: string;
  readonly path?: string;
}
