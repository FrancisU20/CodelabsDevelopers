import type { OperationBody } from "../contract/operation-body";
import { parseJson } from "../request/parse-json";
import { createValidator } from "./create-validator";
import type { Violation } from "./violation";

const ROOT = "#";
const CONTAINER_KEYWORDS = new Set(["properties", "items", "$ref", "allOf"]);

export const findViolations = (body: OperationBody, text: string): Violation[] => {
  const instance = parseJson(text);
  if (instance === undefined) return [{ location: ROOT, keyword: "json" }];
  const { errors } = createValidator(body.schema).validate(instance);
  return errors
    .filter(({ keyword }) => !CONTAINER_KEYWORDS.has(keyword))
    .map(({ instanceLocation, keyword }) => ({ location: instanceLocation, keyword }));
};
