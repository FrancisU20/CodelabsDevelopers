import type { HttpRequest } from "../../request/http-request";
import { listVariables } from "../../request/list-variables";
import { camelCase } from "./camel-case";
import type { CodeGenerator } from "./code-generator";
import { joinSections } from "./join-sections";
import { renderTemplate } from "./render-template";
import type { TemplateSyntax } from "./template-syntax";

const CONCATENATION = " + ";

const syntax: TemplateSyntax = {
  literal: (text) => `"${text.replace(/[\\"]/g, "\\$&")}"`,
  variable: camelCase,
};

const IMPORTS = `import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;`;

const createCall = ({ method, url, headers, body }: HttpRequest): string =>
  [
    "var request = HttpRequest.newBuilder()",
    "    .timeout(Duration.ofSeconds(30))",
    `    .uri(URI.create(${renderTemplate(url, syntax, CONCATENATION)}))`,
    ...headers.map(({ name, value }) => `    .header("${name}", ${renderTemplate(value, syntax, CONCATENATION)})`),
    `    .method("${method.toUpperCase()}", HttpRequest.BodyPublishers.${body === null ? "noBody()" : "ofString(payload)"})`,
    "    .build();",
  ].join("\n");

const RESULT = `var response = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());
if (response.statusCode() >= 400) {
    throw new IllegalStateException(response.statusCode() + " " + response.body());
}
System.out.println(response.body());`;

const indent = (text: string): string => text.replace(/^(?=.)/gm, "        ");

const createMain = (request: HttpRequest): string =>
  joinSections([
    listVariables(request)
      .map((name) => `var ${camelCase(name)} = System.getenv("${name}");`)
      .join("\n"),
    request.body === null ? null : `var payload = """\n${request.body.replaceAll("\\", "\\\\")}""";`,
    createCall(request),
    RESULT,
  ]);

export const javaGenerator: CodeGenerator = {
  id: "java",
  label: "Java",
  syntax: "java",
  generate: (request) =>
    joinSections([
      IMPORTS,
      `public class Example {\n    public static void main(String[] args) throws Exception {\n${indent(createMain(request))}\n    }\n}`,
    ]),
};
