import { DocsBody, DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/layouts/docs/page";
import type { Metadata } from "next";
import { createPageMetadata } from "@/composition/create-page-metadata";
import { findGuide, listGuideSlugs } from "@/composition/find-page";
import { guideComponents } from "@/composition/guide-components";

type GuidePageProps = { readonly params: Promise<{ readonly slug?: string[] }> };

const GuidePage = async ({ params }: GuidePageProps) => {
  const { data } = findGuide((await params).slug);
  const { body: Guide, toc } = await data.load();
  return (
    <DocsPage toc={toc}>
      <DocsTitle>{data.title}</DocsTitle>
      <DocsDescription>{data.description}</DocsDescription>
      <DocsBody>
        <Guide components={guideComponents} />
      </DocsBody>
    </DocsPage>
  );
};

export const dynamicParams = false;

export const generateStaticParams = listGuideSlugs;

export const generateMetadata = async ({ params }: GuidePageProps): Promise<Metadata> => {
  const { url, data } = findGuide((await params).slug);
  return createPageMetadata({ title: data.title ?? url, description: data.description, url });
};

export default GuidePage;
