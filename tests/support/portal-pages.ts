import { readFileSync } from "node:fs";

const SITEMAP = "out/sitemap.xml";
const LOCATION = /<loc>([^<]+)<\/loc>/g;

export const PORTAL_PAGES: readonly string[] = [
  ...[...readFileSync(SITEMAP, "utf8").matchAll(LOCATION)].map(([, url = ""]) => new URL(url).pathname),
  "/404",
];
