const CONTRACT_TAG = /^contract-(\d{4,})-v\d+\.\d+\.\d+$/;

export const readActivationSequence = (tagName: string): number | null => {
  const [, sequence] = CONTRACT_TAG.exec(tagName) ?? [];
  return sequence === undefined ? null : Number(sequence);
};
