import { loader } from "fumadocs-core/source";
import { defineDocs } from "fumadocs-mdx/macro";
import type { Document, OperationOutput, PagesBuilder, WebhookOutput } from "fumadocs-openapi";
import { createOpenAPI } from "fumadocs-openapi/server";
import { contract } from "./contract";

const REFERENCE_DIRECTORY = "referencia";

const guides = defineDocs({ dir: "content/invoicing" });

const openapi = createOpenAPI({ input: { invoicing: () => contract.document as unknown as Document } });

const kebabCase = (name: string): string => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

type ReferenceEntry = Omit<OperationOutput, "path"> | Omit<WebhookOutput, "path">;

function nameReferencePage(this: PagesBuilder, output: ReferenceEntry): string {
  if (output.type === "webhook") return kebabCase(output.item.name);
  const { path, method } = output.item;
  return kebabCase(this.document.paths?.[path]?.[method]?.operationId ?? path);
}

export const source = loader(
  {
    guides: guides.toFumadocsSource(),
    reference: await openapi.staticSource({
      baseDir: REFERENCE_DIRECTORY,
      groupBy: "tag",
      meta: { folderStyle: "separator" },
      name: nameReferencePage,
    }),
  },
  { baseUrl: "/invoicing", plugins: [openapi.loaderPlugin()] },
);
