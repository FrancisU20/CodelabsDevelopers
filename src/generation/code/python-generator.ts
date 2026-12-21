import type { HttpRequest } from "../../request/http-request";
import { listVariables } from "../../request/list-variables";
import type { CodeGenerator } from "./code-generator";
import { joinSections } from "./join-sections";
import { renderTemplate } from "./render-template";
import type { TemplateSyntax } from "./template-syntax";

const syntax: TemplateSyntax = {
  literal: (text) => text.replace(/[\\"]/g, "\\$&").replace(/[{}]/g, "$&$&"),
  variable: (name) => `{${name}}`,
};

const createCall = ({ method, url, headers, body }: HttpRequest): string =>
  [
    `response = requests.${method}(`,
    `    f"${renderTemplate(url, syntax)}",`,
    "    headers={",
    ...headers.map(({ name, value }) => `        "${name}": f"${renderTemplate(value, syntax)}",`),
    "    },",
    ...(body === null ? [] : ['    data=payload.encode("utf-8"),']),
    "    timeout=30,",
    ")",
  ].join("\n");

const RESULT = `result = response.json()
if not response.ok:
    raise RuntimeError(f"{response.status_code} {result['code']}")
print(result)`;

export const pythonGenerator: CodeGenerator = {
  id: "python",
  label: "Python",
  syntax: "python",
  generate: (request) =>
    joinSections([
      "import os\n\nimport requests",
      listVariables(request)
        .map((name) => `${name} = os.environ["${name}"]`)
        .join("\n"),
      request.body === null ? null : `payload = r"""${request.body}"""`,
      createCall(request),
      RESULT,
    ]),
};
