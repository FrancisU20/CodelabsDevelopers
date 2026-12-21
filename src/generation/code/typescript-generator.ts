import { listVariables } from "../../request/list-variables";
import type { CodeGenerator } from "./code-generator";
import { ecmascriptRequest } from "./ecmascript-request";
import { joinSections } from "./join-sections";

const READ_VARIABLE = `const readVariable = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(\`Falta la variable \${name}\`);
  return value;
};`;

const RESULT = `if (!response.ok) {
  const failure = (await response.json()) as { code: string };
  throw new Error(\`\${response.status} \${failure.code}\`);
}
console.log(await response.json());`;

export const typescriptGenerator: CodeGenerator = {
  id: "typescript",
  label: "TypeScript",
  syntax: "typescript",
  generate: (request) =>
    joinSections([
      READ_VARIABLE,
      listVariables(request)
        .map((name) => `const ${name} = readVariable("${name}");`)
        .join("\n"),
      ecmascriptRequest(request),
      RESULT,
    ]),
};
