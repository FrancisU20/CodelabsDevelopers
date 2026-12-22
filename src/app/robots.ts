import type { MetadataRoute } from "next";
import { isReleased, SITE_URL } from "@/composition/site";

export const dynamic = "force-static";

const robots = (): MetadataRoute.Robots => ({
  rules: { userAgent: "*", allow: "/" },
  ...(isReleased ? { sitemap: `${SITE_URL}/sitemap.xml` } : {}),
});

export default robots;
