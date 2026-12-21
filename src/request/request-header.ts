import type { TemplatePart } from "./template-part";

export interface RequestHeader {
  readonly name: string;
  readonly value: readonly TemplatePart[];
}
