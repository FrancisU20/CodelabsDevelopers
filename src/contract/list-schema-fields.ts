import type { JsonObject } from "./json-object";
import type { JsonValue } from "./json-value";
import type { OperationBody } from "./operation-body";
import type { SchemaField } from "./schema-field";

const SCHEMA_PREFIX = "#/components/schemas/";

const isObject = (node: JsonValue | undefined): node is JsonObject =>
  node !== null && typeof node === "object" && !Array.isArray(node);

const readObject = (node: JsonValue | undefined): JsonObject => (isObject(node) ? node : {});

const collectFields = (node: JsonValue, schemas: JsonObject, visited: readonly string[]): SchemaField[] => {
  if (Array.isArray(node)) return node.flatMap((entry: JsonValue) => collectFields(entry, schemas, visited));
  if (!isObject(node)) return [];
  if (typeof node.$ref === "string") {
    const name = node.$ref.replace(SCHEMA_PREFIX, "");
    return visited.includes(name) ? [] : collectFields(readObject(schemas[name]), schemas, [...visited, name]);
  }
  const own = Object.entries(readObject(node.properties)).flatMap(([name, property]) => {
    const { description } = readObject(property);
    return [
      { name, description: typeof description === "string" ? description : "" },
      ...collectFields(property, schemas, visited),
    ];
  });
  const nested = [node.items, node.allOf, node.anyOf, node.oneOf].filter((entry) => entry !== undefined);
  return [...own, ...nested.flatMap((entry) => collectFields(entry, schemas, visited))];
};

export const listSchemaFields = ({ schema }: OperationBody): SchemaField[] => {
  const { components, ...root } = schema;
  return collectFields(root, readObject(readObject(components).schemas), []);
};
