import { createHash } from "node:crypto";

const sortKeys = (_key: string, value: unknown) =>
  value !== null && typeof value === "object" && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value).sort(([first], [second]) => first.localeCompare(second)))
    : value;

export const fingerprint = (part: object): string =>
  createHash("sha256").update(JSON.stringify(part, sortKeys)).digest("hex");
