import type { HttpRequest } from "../../request/http-request";
import { renderTemplate } from "./render-template";
import type { TemplateSyntax } from "./template-syntax";

const syntax: TemplateSyntax = {
  literal: (text) => text.replace(/[\\`$]/g, "\\$&"),
  variable: (name) => `\${${name}}`,
};

const quote = (text: string): string => `\`${text}\``;

const indent = (text: string, spaces: string): string => text.replaceAll("\n", `\n${spaces}`);

export const ecmascriptRequest = ({ method, url, headers, body }: HttpRequest): string =>
  [
    `const response = await fetch(${quote(renderTemplate(url, syntax))}, {`,
    `  method: "${method.toUpperCase()}",`,
    "  headers: {",
    ...headers.map(({ name, value }) => `    "${name}": ${quote(renderTemplate(value, syntax))},`),
    "  },",
    ...(body === null ? [] : [`  body: JSON.stringify(${indent(body, "  ")}),`]),
    "  signal: AbortSignal.timeout(30_000),",
    "});",
  ].join("\n");
