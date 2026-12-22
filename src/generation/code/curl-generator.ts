import type { CodeGenerator } from "./code-generator";
import { renderTemplate } from "./render-template";
import type { TemplateSyntax } from "./template-syntax";

const syntax: TemplateSyntax = {
  literal: (text) => text.replace(/[\\"$`]/g, "\\$&"),
  variable: (name) => `$${name}`,
};

const singleQuoted = (text: string): string => `'${text.replaceAll("'", `'\\''`)}'`;

export const curlGenerator: CodeGenerator = {
  id: "curl",
  label: "cURL",
  syntax: "bash",
  generate: ({ method, url, headers, body }) =>
    [
      `curl --request ${method.toUpperCase()} "${renderTemplate(url, syntax)}"`,
      "  --fail-with-body --max-time 30",
      ...headers.map(({ name, value }) => `  --header "${name}: ${renderTemplate(value, syntax)}"`),
      ...(body === null ? [] : [`  --data ${singleQuoted(body)}`]),
    ].join(" \\\n"),
};
