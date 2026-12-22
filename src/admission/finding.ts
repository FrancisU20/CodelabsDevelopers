export interface Finding {
  readonly rule: string;
  readonly detail: string;
  readonly isBlocking: boolean;
}
