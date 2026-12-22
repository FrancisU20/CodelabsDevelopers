import type { JsonValue } from "../contract/json-value";
import type { OperationParameter } from "../contract/operation-parameter";
import type { RequestDraft } from "../request/request-draft";
import { createValidator } from "./create-validator";
import type { Violation } from "./violation";

const NUMERIC_TYPES = new Set(["integer", "number"]);
const DECIMAL = /^-?\d+(\.\d+)?$/;

const readValue = (type: JsonValue | undefined, text: string): string | number =>
  typeof type === "string" && NUMERIC_TYPES.has(type) && DECIMAL.test(text) ? Number(text) : text;

export const findParameterViolations = (
  parameters: readonly OperationParameter[],
  draft: RequestDraft,
): Violation[] =>
  parameters.flatMap(({ name, schema }) => {
    const text = draft.parameters[name];
    if (!text) return [];
    const { errors } = createValidator(schema).validate(readValue(schema.type, text));
    return errors.map(({ keyword }) => ({ location: `#/${name}`, keyword }));
  });
