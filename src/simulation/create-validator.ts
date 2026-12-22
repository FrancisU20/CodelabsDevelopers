import { Validator } from "@cfworker/json-schema";
import type { JsonObject } from "../contract/json-object";

const DRAFT = "2020-12";

export const createValidator = (schema: JsonObject): Validator => new Validator({ ...schema }, DRAFT, false);
