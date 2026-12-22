import { notFound } from "next/navigation";
import { REFERENCE_DIRECTORY, source } from "./source";

type PortalPage = ReturnType<typeof source.getPages>[number];
type PageOf<Kind extends PortalPage["type"]> = Extract<PortalPage, { type: Kind }>;

const isPageOf =
  <Kind extends PortalPage["type"]>(kind: Kind) =>
  (page: PortalPage): page is PageOf<Kind> =>
    page.type === kind;

export const findGuide = (slug: readonly string[] = []): PageOf<"guides"> =>
  source.getPages().filter(isPageOf("guides")).find(({ slugs }) => slugs.join("/") === slug.join("/")) ?? notFound();

export const findReference = (slug: readonly string[]): PageOf<"reference"> =>
  source
    .getPages()
    .filter(isPageOf("reference"))
    .find(({ slugs }) => slugs.join("/") === [REFERENCE_DIRECTORY, ...slug].join("/")) ?? notFound();

export const listGuideSlugs = () =>
  source.getPages().filter(isPageOf("guides")).map(({ slugs }) => ({ slug: slugs }));

export const listReferenceSlugs = () =>
  source.getPages().filter(isPageOf("reference")).map(({ slugs }) => ({ slug: slugs.slice(1) }));
