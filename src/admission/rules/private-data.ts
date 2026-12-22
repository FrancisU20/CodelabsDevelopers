import type { JsonValue } from "../../contract/json-value";
import type { ContractRule } from "../contract-rule";
import { listContractNodes } from "../../contract/list-contract-nodes";

const PRIVATE_PATTERNS: Readonly<Record<string, RegExp>> = {
  "an AWS account": /\b\d{12}\b/,
  "an AWS resource name": /\barn:aws/i,
  "an AWS host": /\b(amazonaws|amazoncognito|cloudfront)\.(com|net)\b/i,
  "an internal account name": /\bcodelabs-invoicing-(dev|evidence|prod)\b/i,
  "an SRI access key": /\b\d{49}\b/,
  "a tax identifier": /\b\d{10}001\b/,
  "an email address": /[\w.+-]+@(?!example\.(com|org|net)\b)[\w-]+\.[\w.-]+/i,
  "a private key": /-----BEGIN [A-Z ]*(PRIVATE KEY|CERTIFICATE)-----/,
  "an access credential": /\b(AKIA|ASIA)[0-9A-Z]{16}\b|\beyJ[\w-]{10,}\.[\w-]{10,}\./,
};

const describePrivateData = (text: string): string[] =>
  Object.entries(PRIVATE_PATTERNS).flatMap(([name, pattern]) => (pattern.test(text) ? [name] : []));

export const privateData: ContractRule = {
  id: "private-data",
  isBlocking: true,
  inspect: ({ document }) =>
    listContractNodes(document as unknown as JsonValue).flatMap(({ location, key, value }) => {
      const text = value !== null && typeof value === "object" ? key : `${key}\n${String(value)}`;
      return describePrivateData(text).map((name) => `${location} contains ${name}`);
    }),
};
