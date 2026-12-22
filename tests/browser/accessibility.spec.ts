import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { getOperation, getOperationPage } from "../support/portal-contract";
import { PORTAL_PAGES } from "../support/portal-pages";

const invoice = getOperation("createInvoice");
const THEMES = ["light", "dark"] as const;
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const findViolations = async (page: Page): Promise<string[]> => {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  return violations.flatMap(({ id, nodes }) => nodes.map(({ target }) => `${id}: ${target.join(" ")}`));
};

const OPEN_STATES: Readonly<Record<string, (page: Page) => Promise<void>>> = {
  search: async (page) => {
    await page.keyboard.press("ControlOrMeta+k");
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("combobox").fill(invoice.title.toLowerCase());
    await expect(dialog.getByText(invoice.title).first()).toBeVisible();
  },
  phoneMenu: async (page) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole("button", { name: /navegación|barra lateral|menú/i }).first().click();
  },
  invalidRequest: async (page) => {
    await page.getByText("Editar solicitud").click();
    await page.getByLabel("Cuerpo JSON").fill("{}");
    await page.getByRole("button", { name: "Simular solicitud" }).click();
    await expect(page.getByText("HTTP 400", { exact: true })).toBeVisible();
  },
};

Object.entries(OPEN_STATES).forEach(([state, open]) =>
  THEMES.forEach((colorScheme) =>
    test(`state_${state}_${colorScheme}_MeetsWcag`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto(getOperationPage("createInvoice"));
      await page.waitForLoadState("networkidle");
      await open(page);

      expect(await findViolations(page)).toEqual([]);
    }),
  ),
);

PORTAL_PAGES.forEach((path) =>
  THEMES.forEach((colorScheme) =>
    test(`page_${path}_${colorScheme}_MeetsWcag`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto(path);
      await page.waitForLoadState("networkidle");

      expect(await findViolations(page)).toEqual([]);
    }),
  ),
);
