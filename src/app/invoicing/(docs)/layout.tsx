import { DocsLayout } from "fumadocs-ui/layouts/docs";
import type { ReactNode } from "react";
import { source } from "@/composition/source";

const InvoicingLayout = ({ children }: { readonly children: ReactNode }) => (
  <DocsLayout
    tree={source.getPageTree()}
    nav={{ title: "Codelabs Invoicing", url: "/invoicing" }}
    themeSwitch={{ mode: "light-dark-system" }}
  >
    {children}
  </DocsLayout>
);

export default InvoicingLayout;
