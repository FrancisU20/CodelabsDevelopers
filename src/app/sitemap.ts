import type { MetadataRoute } from "next";
import { SITE_URL } from "@/composition/site";
import { source } from "@/composition/source";

export const dynamic = "force-static";

const sitemap = (): MetadataRoute.Sitemap =>
  ["/", ...source.getPages().map(({ url }) => url)].map((url) => ({ url: new URL(url, SITE_URL).href }));

export default sitemap;
