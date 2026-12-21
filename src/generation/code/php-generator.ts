import type { HttpRequest } from "../../request/http-request";
import { listVariables } from "../../request/list-variables";
import { camelCase } from "./camel-case";
import type { CodeGenerator } from "./code-generator";
import { joinSections } from "./join-sections";
import { renderTemplate } from "./render-template";
import type { TemplateSyntax } from "./template-syntax";

const syntax: TemplateSyntax = {
  literal: (text) => text.replace(/[\\"$]/g, "\\$&"),
  variable: (name) => `{$${camelCase(name)}}`,
};

const createCall = ({ method, url, headers, body }: HttpRequest): string =>
  [
    `$curl = curl_init("${renderTemplate(url, syntax)}");`,
    "curl_setopt_array($curl, [",
    `    CURLOPT_CUSTOMREQUEST => "${method.toUpperCase()}",`,
    "    CURLOPT_RETURNTRANSFER => true,",
    "    CURLOPT_TIMEOUT => 30,",
    "    CURLOPT_HTTPHEADER => [",
    ...headers.map(({ name, value }) => `        "${name}: ${renderTemplate(value, syntax)}",`),
    "    ],",
    ...(body === null ? [] : ["    CURLOPT_POSTFIELDS => $payload,"]),
    "]);",
  ].join("\n");

const RESULT = `$response = curl_exec($curl);
if ($response === false) {
    throw new RuntimeException(curl_error($curl));
}

$status = curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
$result = json_decode($response, true, flags: JSON_THROW_ON_ERROR);
if ($status >= 400) {
    throw new RuntimeException("{$status} {$result['code']}");
}
print_r($result);`;

export const phpGenerator: CodeGenerator = {
  id: "php",
  label: "PHP",
  syntax: "php",
  generate: (request) =>
    joinSections([
      "<?php",
      listVariables(request)
        .map((name) => `$${camelCase(name)} = getenv("${name}");`)
        .join("\n"),
      request.body === null ? null : `$payload = <<<'JSON'\n${request.body}\nJSON;`,
      createCall(request),
      RESULT,
    ]),
};
