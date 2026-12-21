import type { HttpRequest } from "./http-request";

export const listVariables = ({ url, headers }: HttpRequest): string[] => [
  ...new Set(
    [...url, ...headers.flatMap(({ value }) => value)].flatMap((part) => (part.kind === "variable" ? [part.name] : [])),
  ),
];
