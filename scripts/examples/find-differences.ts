import { isDeepStrictEqual } from "node:util";
import type { HttpRequest } from "@/request/http-request";
import type { TemplatePart } from "@/request/template-part";
import type { ReceivedRequest } from "./received-request";

type Values = Readonly<Record<string, string>>;

const render = (parts: readonly TemplatePart[], values: Values): string =>
  parts.map((part) => (part.kind === "literal" ? part.text : (values[part.name] ?? ""))).join("");

const parse = (body: string): object | null => (body === "" ? null : (JSON.parse(body) as object));

export const findDifferences = (
  expected: HttpRequest,
  received: ReceivedRequest | undefined,
  values: Values,
): string[] => {
  if (received === undefined) return ["request"];
  const headers = expected.headers.filter(
    ({ name, value }) => !received.headers[name.toLowerCase()]?.includes(render(value, values)),
  );
  return [
    ...(received.method === expected.method.toUpperCase() ? [] : ["method"]),
    ...(received.path === render(expected.url, { ...values, BASE_URL: "" }) ? [] : ["url"]),
    ...headers.map(({ name }) => name),
    ...(isDeepStrictEqual(parse(received.body), parse(expected.body ?? "")) ? [] : ["body"]),
  ];
};
