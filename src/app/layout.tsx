import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PortalProvider } from "@/features/shell/portal-provider";
import { fontVariables } from "@/styles/fonts";
import "@/styles/global.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://developers.codelabsecuador.com"),
  title: { default: "Codelabs Developers", template: "%s | Codelabs Developers" },
  icons: "/codelabs-mark.svg",
  robots: { index: false, follow: false },
};

const RootLayout = ({ children }: { readonly children: ReactNode }) => (
  <html lang="es" className={fontVariables} suppressHydrationWarning>
    <body className="flex min-h-screen flex-col font-sans">
      <PortalProvider>{children}</PortalProvider>
    </body>
  </html>
);

export default RootLayout;
