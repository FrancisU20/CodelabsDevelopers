import type { HttpRequest } from "../../request/http-request";
import type { RequestHeader } from "../../request/request-header";
import { listVariables } from "../../request/list-variables";
import { camelCase } from "./camel-case";
import type { CodeGenerator } from "./code-generator";
import { joinSections } from "./join-sections";
import { renderTemplate } from "./render-template";
import type { TemplateSyntax } from "./template-syntax";

const CONTENT_TYPE = "Content-Type";

const syntax: TemplateSyntax = {
  literal: (text) => text.replace(/[\\"]/g, "\\$&").replace(/[{}]/g, "$&$&"),
  variable: (name) => `{${camelCase(name)}}`,
};

const pascalCase = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1);

const addHeader = ({ name, value }: RequestHeader): string =>
  `request.Headers.Add("${name}", $"${renderTemplate(value, syntax)}");`;

const createCall = ({ method, url, headers, body }: HttpRequest): string => {
  const mediaType = headers.find(({ name }) => name === CONTENT_TYPE);
  return [
    "using var client = new HttpClient { Timeout = TimeSpan.FromSeconds(30) };",
    `using var request = new HttpRequestMessage(HttpMethod.${pascalCase(method)}, $"${renderTemplate(url, syntax)}");`,
    ...headers.filter((header) => header !== mediaType).map(addHeader),
    ...(body === null || mediaType === undefined
      ? []
      : [`request.Content = new StringContent(payload, Encoding.UTF8, "${renderTemplate(mediaType.value, syntax)}");`]),
  ].join("\n");
};

const RESULT = `using var response = await client.SendAsync(request);
var result = await response.Content.ReadAsStringAsync();
if (!response.IsSuccessStatusCode)
{
    throw new HttpRequestException($"{(int)response.StatusCode} {result}");
}
Console.WriteLine(result);`;

export const csharpGenerator: CodeGenerator = {
  id: "csharp",
  label: "C#",
  syntax: "csharp",
  generate: (request) =>
    joinSections([
      "using System.Text;",
      listVariables(request)
        .map((name) => `var ${camelCase(name)} = Environment.GetEnvironmentVariable("${name}");`)
        .join("\n"),
      request.body === null ? null : `var payload = """\n${request.body}\n""";`,
      createCall(request),
      RESULT,
    ]),
};
