import type { Activation } from "./list-activations.ts";

export const findActivationTag = (activations: readonly Activation[], sequence: number): string => {
  const tagName = activations.find((activation) => activation.sequence === sequence)?.tagName;
  if (tagName === undefined) throw new Error(`Activation ${sequence} has no release`);
  return tagName;
};
