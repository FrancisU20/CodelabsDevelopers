import type { PostmanSetting } from "./postman-setting";

export type PostmanAuth =
  | { readonly type: "bearer"; readonly bearer: readonly PostmanSetting[] }
  | { readonly type: "basic"; readonly basic: readonly PostmanSetting[] };
