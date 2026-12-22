import { expect, it } from "vitest";
import type { JsonObject } from "@/contract/json-object";
import { listSchemaFields } from "@/contract/list-schema-fields";

const reference = (name: string) => ({ $ref: `#/components/schemas/${name}` });

const SCHEMAS = {
  Category: { properties: { label: { description: "Nombre" }, children: { items: reference("Category") } } },
  Extended: { allOf: [reference("Category"), { properties: { color: {} } }] },
};

it.each<[string, JsonObject, string[]]>([
  ["RecursiveSchema", reference("Category"), ["label", "children"]],
  ["CombinedSchema", reference("Extended"), ["label", "children", "color"]],
  ["ListSchema", { type: "array", items: reference("Category") }, ["label", "children"]],
])("listSchemaFields_%s_ReturnsEachFieldOnce", (_case, schema, names) => {
  const fields = listSchemaFields({
    mediaType: "application/json",
    examples: [],
    schema: { ...schema, components: { schemas: SCHEMAS } },
  });

  expect(fields.map(({ name }) => name)).toEqual(names);
});
