const VERSION = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

const readParts = (version: string): readonly number[] => VERSION.exec(version)?.slice(1).map(Number) ?? [];

export const isApiVersion = (version: string): boolean => VERSION.test(version);

export const isLaterVersion = (candidate: string, published: string): boolean => {
  const base = readParts(published);
  const difference = readParts(candidate)
    .map((part, index) => part - (base[index] ?? 0))
    .find((delta) => delta !== 0);
  return (difference ?? 0) > 0;
};

export const isLaterMajor = (candidate: string, published: string): boolean =>
  (readParts(candidate)[0] ?? 0) > (readParts(published)[0] ?? 0);
