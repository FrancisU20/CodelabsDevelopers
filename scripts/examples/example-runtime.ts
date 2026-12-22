export interface ExampleRuntime {
  readonly file: string;
  readonly probe: readonly [string, ...string[]];
  readonly run: readonly [string, ...string[]];
}
