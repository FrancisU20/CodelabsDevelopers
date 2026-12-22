import { createHash } from "node:crypto";
import type { JsonValue } from "../contract/json-value";

const sortKeys = (_key: string, value: JsonValue) =>
  value !== null && typeof value === "object" && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value).sort(([first], [second]) => first.localeCompare(second)))
    : value;

export const fingerprint = (part: object): string =>
  createHash("sha256").update(JSON.stringify(part, sortKeys)).digest("hex");
