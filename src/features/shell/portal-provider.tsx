"use client";

import { RootProvider } from "fumadocs-ui/provider/next";
import type { ReactNode } from "react";
import { SHELL_COPY } from "./shell-copy";
import { StaticSearchDialog } from "./static-search-dialog";

export const PortalProvider = ({ children }: { readonly children: ReactNode }) => (
  <RootProvider search={{ SearchDialog: StaticSearchDialog }} i18n={{ locale: "es", translations: SHELL_COPY }}>
    {children}
  </RootProvider>
);
