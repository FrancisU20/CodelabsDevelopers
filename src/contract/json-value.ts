import type { JsonObject } from "./json-object";

export type JsonValue = string | number | boolean | null | readonly JsonValue[] | JsonObject;
