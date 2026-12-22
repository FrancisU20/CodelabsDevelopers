import type { GuideFingerprints } from "./guide-fingerprints";

export interface GuideReview {
  readonly missing: readonly string[];
  readonly outdated: readonly string[];
  readonly fingerprints: GuideFingerprints;
}
