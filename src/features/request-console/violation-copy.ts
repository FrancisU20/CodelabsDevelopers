import type { Violation } from "@/simulation/violation";

const KEYWORDS: Readonly<Record<string, string>> = {
  json: "no es un JSON válido",
  required: "falta un campo obligatorio",
  type: "tiene un tipo incorrecto",
  pattern: "tiene un formato incorrecto",
  enum: "no es un valor permitido",
  const: "no es el valor esperado",
  minLength: "es demasiado corto",
  maxLength: "es demasiado largo",
  minimum: "es menor que el mínimo",
  maximum: "es mayor que el máximo",
  minItems: "necesita al menos un elemento",
};

const UNKNOWN_KEYWORD = "no cumple el contrato";
const ROOT_LABEL = "El cuerpo";

export const describeViolation = ({ location, keyword }: Violation): string => {
  const field = location.replace(/^#\/?/, "").replaceAll("/", ".");
  return `${field || ROOT_LABEL} ${KEYWORDS[keyword] ?? UNKNOWN_KEYWORD}`;
};
