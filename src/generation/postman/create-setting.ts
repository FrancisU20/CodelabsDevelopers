import type { PostmanSetting } from "./postman-setting";

export const createSetting = (key: string, variable: string): PostmanSetting => ({
  key,
  value: `{{${variable}}}`,
  type: "string",
});
