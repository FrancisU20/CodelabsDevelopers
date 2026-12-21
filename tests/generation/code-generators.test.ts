import { describe, expect, it } from "vitest";
import { CODE_GENERATORS } from "@/generation/code/code-generators";
import type { HttpRequest } from "@/request/http-request";

const request: HttpRequest = {
  method: "post",
  url: [{ kind: "variable", name: "BASE_URL" }, { kind: "literal", text: "/v1/items" }],
  headers: [{ name: "Idempotency-Key", value: [{ kind: "literal", text: "a\"b`c$d\\e{f}" }] }],
  body: "{ \"name\": \"O'Brien \\\"x\\\"\" }",
};

const EXPECTED: Readonly<Record<string, readonly string[]>> = {
  curl: ["a\\\"b\\`c\\$d\\\\e{f}", "O'\\''Brien"],
  javascript: ["a\"b\\`c\\$d\\\\e{f}"],
  typescript: ["a\"b\\`c\\$d\\\\e{f}"],
  python: ["a\\\"b`c$d\\\\e{{f}}", "r\"\"\"{ \"name\": \"O'Brien \\\"x"],
  php: ["a\\\"b`c\\$d\\\\e{f}", "<<<'JSON'"],
  csharp: ["a\\\"b`c$d\\\\e{{f}}"],
  java: ["a\\\"b`c$d\\\\e{f}", "O'Brien \\\\\"x"],
};

describe("CODE_GENERATORS", () => {
  it.each(CODE_GENERATORS)("generate_SpecialCharacters_AreEscapedIn $label", ({ id, generate }) => {
    const code = generate(request);

    expect(EXPECTED[id]?.filter((fragment) => !code.includes(fragment))).toEqual([]);
  });
});
