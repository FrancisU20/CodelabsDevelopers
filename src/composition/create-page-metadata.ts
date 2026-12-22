import type { Metadata } from "next";
import { stripCodeMarks } from "@/features/shell/strip-code-marks";
import { SITE_NAME } from "./site";

interface PageSummary {
  readonly title: string;
  readonly description?: string;
  readonly url: string;
}

const SHARE_IMAGE = { url: "/share.png", width: 1200, height: 630, alt: "Documentación de la API de Codelabs" };

export const createPageMetadata = ({ title, description = "", url }: PageSummary): Metadata => {
  const summary = stripCodeMarks(description);
  return {
    title,
    description: summary,
    alternates: { canonical: url },
    openGraph: { title, description: summary, url, siteName: SITE_NAME, locale: "es_EC", type: "website", images: SHARE_IMAGE },
    twitter: { card: "summary_large_image" },
  };
};
