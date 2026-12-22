import { DocsBody, DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/layouts/docs/page";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { guideComponents } from "@/composition/guide-components";
import { findPageOperation, operationUrls } from "@/composition/operations";
import { findRelatedGuides } from "@/composition/related-guides";
import { source } from "@/composition/source";
import { ApiReference } from "@/features/api-reference/api-reference";
import { stripCodeMarks } from "@/features/shell/strip-code-marks";

type InvoicingPageProps = { readonly params: Promise<{ readonly slug?: string[] }> };

const findPage = async ({ params }: InvoicingPageProps) => source.getPage((await params).slug) ?? notFound();

const InvoicingPage = async (props: InvoicingPageProps) => {
  const page = await findPage(props);
  if (page.type === "reference") {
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
  }
  const { body: Guide, toc } = await page.data.load();
  return (
    <DocsPage toc={toc}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription>{page.data.description}</DocsDescription>
      <DocsBody>
        <Guide components={guideComponents} />
      </DocsBody>
    </DocsPage>
  );
};

export const generateStaticParams = () => source.generateParams();

export const generateMetadata = async (props: InvoicingPageProps): Promise<Metadata> => {
  const { url, data } = await findPage(props);
  return { title: data.title, description: stripCodeMarks(data.description ?? ""), alternates: { canonical: url } };
};

export default InvoicingPage;
