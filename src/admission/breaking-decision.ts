export interface BreakingDecision {
  readonly contractSha256: string;
  readonly reason: string;
  readonly decidedAt: string;
}
