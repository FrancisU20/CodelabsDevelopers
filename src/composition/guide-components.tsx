import defaultMdxComponents from "fumadocs-ui/mdx";
import { ErrorCatalog } from "@/features/error-catalog/error-catalog";
import { InvoiceJourney } from "@/features/overview/invoice-journey";
import { OperationIndex } from "@/features/overview/operation-index";
import { contract } from "./contract";
import { operationUrls } from "./operations";
import { PreviewOnly } from "./preview-only";
import { RequestExample } from "./request-example";

export const guideComponents = {
  ...defaultMdxComponents,
  InvoiceJourney,
  PreviewOnly,
  RequestExample,
  ErrorCatalog: () => <ErrorCatalog operations={contract.operations} />,
  OperationIndex: () => <OperationIndex operations={contract.operations} operationUrls={operationUrls} />,
};
