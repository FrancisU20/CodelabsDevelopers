import type { Metadata } from "next";
import type { ReactNode } from "react";
import { isIndexable, SITE_NAME, SITE_URL } from "@/composition/site";
import { PortalProvider } from "@/features/shell/portal-provider";
import { fontVariables } from "@/styles/fonts";
import "@/styles/global.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  icons: "/codelabs-mark.svg",
  robots: { index: isIndexable, follow: isIndexable },
};

const RootLayout = ({ children }: { readonly children: ReactNode }) => (
  <html lang="es" className={fontVariables} suppressHydrationWarning>
    <body className="flex min-h-screen flex-col font-sans">
      <PortalProvider>{children}</PortalProvider>
    </body>
  </html>
);

export default RootLayout;
