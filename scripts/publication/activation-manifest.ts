export interface ActivationManifest {
  readonly channel: string;
  readonly apiVersion: string;
  readonly activationSequence: number;
  readonly rollbackOf?: number;
  readonly backend: { readonly commit: string };
  readonly contract: { readonly sha256: string };
}
