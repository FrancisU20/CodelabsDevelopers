import defaultMdxComponents from "fumadocs-ui/mdx";
import { InvoiceJourney } from "@/features/overview/invoice-journey";
import { OperationIndex } from "@/features/overview/operation-index";
import { contract } from "./contract";
import { operationUrls } from "./operations";

export const guideComponents = {
  ...defaultMdxComponents,
  InvoiceJourney,
  OperationIndex: () => <OperationIndex operations={contract.operations} operationUrls={operationUrls} />,
};
