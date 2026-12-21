import type { PublicOperation } from "@/contract/public-operation";
import { contract } from "./contract";
import { source } from "./source";

type ReferencePage = Extract<ReturnType<typeof source.getPages>[number], { type: "reference" }>;

export const findPageOperation = (page: ReferencePage): PublicOperation => {
  const [item] = page.data.getOpenAPIPageProps().operations ?? [];
  const operation = contract.operations.find(({ path, method }) => path === item?.path && method === item.method);
  if (operation === undefined) throw new Error(`No operation for ${page.url}`);
  return operation;
};

export const operationUrls: Readonly<Record<string, string>> = Object.fromEntries(
  source.getPages().flatMap((page) => (page.type === "reference" ? [[findPageOperation(page).id, page.url]] : [])),
);
