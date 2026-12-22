import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { PORTAL_PAGES } from "../support/portal-pages";

const THEMES = ["light", "dark"] as const;
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

PORTAL_PAGES.forEach((path) =>
  THEMES.forEach((colorScheme) =>
    test(`page_${path}_${colorScheme}_MeetsWcag`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto(path);
      await page.waitForLoadState("networkidle");

      const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();

      expect(violations.flatMap(({ id, nodes }) => nodes.map(({ target }) => `${id}: ${target.join(" ")}`))).toEqual([]);
    }),
  ),
);
