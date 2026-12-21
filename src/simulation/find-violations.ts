import { Validator } from "@cfworker/json-schema";
import type { OperationBody } from "../contract/operation-body";
import { parseJson } from "../request/parse-json";
import type { Violation } from "./violation";

const ROOT = "#";
const DRAFT = "2020-12";
const CONTAINER_KEYWORDS = new Set(["properties", "items", "$ref", "allOf"]);

export const findViolations = (body: OperationBody, text: string): Violation[] => {
  const instance = parseJson(text);
  if (instance === undefined) return [{ location: ROOT, keyword: "json" }];
  const { errors } = new Validator({ ...body.schema }, DRAFT, false).validate(instance);
  return errors
    .filter(({ keyword }) => !CONTAINER_KEYWORDS.has(keyword))
    .map(({ instanceLocation, keyword }) => ({ location: instanceLocation, keyword }));
};
