export interface PostmanVariable {
  readonly key: string;
  readonly value: string;
  readonly type: "string" | "secret";
  readonly description: string;
}
