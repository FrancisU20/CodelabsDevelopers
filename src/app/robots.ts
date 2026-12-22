import type { MetadataRoute } from "next";
import { isIndexable, SITE_URL } from "@/composition/site";

export const dynamic = "force-static";

const robots = (): MetadataRoute.Robots => ({
  rules: { userAgent: "*", allow: "/" },
  ...(isIndexable ? { sitemap: `${SITE_URL}/sitemap.xml` } : {}),
});

export default robots;
