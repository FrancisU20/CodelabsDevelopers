import type { ContractRelease } from "./contract-release.ts";
import { readActivationSequence } from "./read-activation-sequence.ts";

export interface Activation {
  readonly sequence: number;
  readonly tagName: string;
}

const readActivation = ({ tagName, isImmutable }: ContractRelease): Activation[] => {
  const sequence = readActivationSequence(tagName);
  if (sequence === null) return [];
  if (!isImmutable) throw new Error(`Release ${tagName} is not immutable`);
  return [{ sequence, tagName }];
};

export const listActivations = (releases: readonly ContractRelease[]): Activation[] => {
  const activations = releases
    .filter(({ isDraft }) => !isDraft)
    .flatMap(readActivation)
    .toSorted((left, right) => right.sequence - left.sequence);
  const repeated = activations.find(({ sequence }, index) => activations[index + 1]?.sequence === sequence);
  if (repeated !== undefined) throw new Error(`Activation ${repeated.sequence} has more than one release`);
  return activations;
};
