import { DocsLayout } from "fumadocs-ui/layouts/docs";
import type { ReactNode } from "react";
import { contract } from "@/composition/contract";
import { source } from "@/composition/source";
import { ContractStamp } from "@/features/shell/contract-stamp";
import { layoutOptions } from "@/features/shell/layout-options";

const InvoicingLayout = ({ children }: { readonly children: ReactNode }) => (
  <DocsLayout
    {...layoutOptions}
    tree={source.getPageTree()}
    sidebar={{ defaultOpenLevel: 1, footer: <ContractStamp manifest={contract.manifest} /> }}
  >
    {children}
  </DocsLayout>
);

export default InvoicingLayout;
