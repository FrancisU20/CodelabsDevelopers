import { listVariables } from "../../request/list-variables";
import type { CodeGenerator } from "./code-generator";
import { ecmascriptRequest } from "./ecmascript-request";
import { joinSections } from "./join-sections";

const RESULT = `if (!response.ok) {
  throw new Error(\`\${response.status} \${await response.text()}\`);
}
console.log(await response.json());`;

export const javascriptGenerator: CodeGenerator = {
  id: "javascript",
  label: "JavaScript",
  syntax: "javascript",
  generate: (request) =>
    joinSections([`const { ${listVariables(request).join(", ")} } = process.env;`, ecmascriptRequest(request), RESULT]),
};
