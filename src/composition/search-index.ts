import type { StructuredData } from "fumadocs-core/mdx-plugins";
import { createOperationIndex } from "@/features/api-reference/create-operation-index";
import { stripCodeMarks } from "@/features/shell/strip-code-marks";
import { findPageOperation } from "./operations";
import type { source } from "./source";

type PortalPage = ReturnType<typeof source.getPages>[number];

const readStructuredData = async (page: PortalPage): Promise<StructuredData> =>
  page.type === "reference" ? createOperationIndex(findPageOperation(page)) : (await page.data.load()).structuredData;

export const createSearchEntry = async (page: PortalPage) => {
  const { title = page.url, description } = page.data;
  return {
    id: page.url,
    url: page.url,
    title,
    description: description === undefined ? undefined : stripCodeMarks(description),
    structuredData: await readStructuredData(page),
  };
};
