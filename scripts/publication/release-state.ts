export interface ReleaseState {
  readonly portalCommit: string;
  readonly activationSequence: number;
  readonly contractSha256: string;
  readonly apiVersion: string;
}
