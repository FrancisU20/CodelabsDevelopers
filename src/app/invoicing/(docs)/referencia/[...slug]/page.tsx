import { DocsBody, DocsPage, DocsTitle } from "fumadocs-ui/layouts/docs/page";
import type { Metadata } from "next";
import { createPageMetadata } from "@/composition/create-page-metadata";
import { findReference, listReferenceSlugs } from "@/composition/find-page";
import { findPageOperation, operationUrls } from "@/composition/operations";
import { findRelatedGuides } from "@/composition/related-guides";
import { ApiReference } from "@/features/api-reference/api-reference";

type ReferencePageProps = { readonly params: Promise<{ readonly slug: string[] }> };

const ReferencePage = async ({ params }: ReferencePageProps) => {
  const page = findReference((await params).slug);
  const operation = findPageOperation(page);
  return (
    <DocsPage full>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsBody>
        <ApiReference
          operation={operation}
          operationUrls={operationUrls}
          guides={await findRelatedGuides(operation)}
          page={page.data.getOpenAPIPageProps()}
        />
      </DocsBody>
    </DocsPage>
  );
};

export const dynamicParams = false;

export const generateStaticParams = listReferenceSlugs;

export const generateMetadata = async ({ params }: ReferencePageProps): Promise<Metadata> => {
  const { url, data } = findReference((await params).slug);
  return createPageMetadata({ title: data.title ?? url, description: data.description, url });
};

export default ReferencePage;
