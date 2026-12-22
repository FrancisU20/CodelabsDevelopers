import type { TemplatePart } from "../../request/template-part";
import type { TemplateSyntax } from "./template-syntax";

export const renderTemplate = (parts: readonly TemplatePart[], syntax: TemplateSyntax, separator = ""): string =>
  parts.map((part) => (part.kind === "literal" ? syntax.literal(part.text) : syntax.variable(part.name))).join(separator);
