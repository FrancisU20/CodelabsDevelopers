import { expect, test } from "@playwright/test";
import { findLinkedScenario, getErrorScenario, getOperation, getOperationPage } from "../support/portal-contract";
import { PORTAL_PAGES } from "../support/portal-pages";

const CREATE_INVOICE = getOperationPage("createInvoice");
const GET_DOCUMENT = getOperationPage("getDocument");
const invoice = getOperation("createInvoice");
const PHONE = { width: 320, height: 812 };

test("simulator_RunScenario_ShowsResponseUsingOnlyPortalRequests", async ({ page, baseURL }) => {
  const external: string[] = [];
  const failures: string[] = [];
  page.on("request", (request) => {
    if (!request.url().startsWith(`${baseURL}/`)) external.push(request.url());
  });
  page.on("pageerror", ({ message }) => failures.push(message));
  page.on("console", (message) => {
    if (message.type() === "error") failures.push(message.text());
  });
  const { id, status, code } = getErrorScenario(invoice);
  await page.goto(CREATE_INVOICE);

  await page.getByLabel("Escenario").selectOption(id);
  await page.getByRole("button", { name: "Simular solicitud" }).click();

  const simulator = page.getByRole("complementary", { name: invoice.title });
  await expect(simulator.getByText(`HTTP ${status}`)).toBeVisible();
  await expect(simulator.getByText(code)).toBeVisible();
  expect(external).toEqual([]);
  expect(failures).toEqual([]);
});

test("simulator_NextStep_OpensTheLinkedScenario", async ({ page }) => {
  const linked = findLinkedScenario();
  test.skip(linked === undefined, "The contract links no scenarios");
  if (linked === undefined) return;
  await page.goto(`${getOperationPage(linked.operationId)}?escenario=${linked.id}`);
  await page.getByRole("button", { name: "Simular solicitud" }).click();

  await page.getByRole("link", { name: "Siguiente paso" }).click();

  await expect(page).toHaveURL(`${getOperationPage(linked.next.operation)}?escenario=${linked.next.scenario}`);
  await expect(page.getByLabel("Escenario")).toHaveValue(linked.next.scenario);
});

test("simulator_EditedRequest_StaysInThePage", async ({ page }) => {
  const marker = "<img src=x onerror=alert(1)>";
  const sent: string[] = [];
  const dialogs: string[] = [];
  page.on("request", (request) => sent.push(`${request.url()} ${request.postData() ?? ""}`));
  page.on("dialog", (dialog) => {
    dialogs.push(dialog.message());
    void dialog.dismiss();
  });
  await page.goto(CREATE_INVOICE);
  await page.getByText("Editar solicitud").click();
  await page.getByLabel("Idempotency-Key").fill(marker);
  await page.getByLabel("Cuerpo JSON").fill(`{"externalId":"${marker}"}`);
  await page.getByRole("button", { name: "Simular solicitud" }).click();

  const simulator = page.getByRole("complementary", { name: invoice.title });
  await expect(simulator.getByText("HTTP 400")).toBeVisible();
  await expect(simulator.getByText("falta un campo obligatorio").first()).toBeVisible();
  const kept = await page.evaluate(() =>
    JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie, location.href]),
  );
  expect([...sent, kept].filter((text) => decodeURIComponent(text).includes("onerror"))).toEqual([]);
  expect(dialogs).toEqual([]);
});

test("securityPolicy_ScriptCallsAnotherOrigin_IsBlockedByTheBrowser", async ({ page }) => {
  await page.goto(CREATE_INVOICE);

  const outcome = await page.evaluate(() => fetch("https://example.invalid/").catch(() => "blocked"));
  const directive = await page.evaluate(
    () =>
      new Promise<string>((resolve) => {
        document.addEventListener("securitypolicyviolation", (event) => resolve(event.effectiveDirective));
        void fetch("https://example.invalid/").catch(() => undefined);
      }),
  );

  expect(outcome).toBe("blocked");
  expect(directive).toBe("connect-src");
});

test("preferences_LanguageAndTheme_PersistAcrossPages", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(CREATE_INVOICE);
  await page.getByLabel("Lenguaje").selectOption("python");
  await page.getByRole("button", { name: "Oscuro" }).first().click();
  await expect(page.locator("html")).toHaveClass(/dark/);

  await page.goto(GET_DOCUMENT);

  await expect(page.getByLabel("Lenguaje")).toHaveValue("python");
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("search_KeyboardShortcut_OpensTheSelectedOperation", async ({ page }) => {
  await page.goto("/invoicing");
  await page.waitForLoadState("networkidle");
  await page.keyboard.press("ControlOrMeta+k");
  await page.getByPlaceholder("Buscar").fill(invoice.title.toLowerCase());
  await expect(page.getByRole("dialog").getByText(invoice.title).first()).toBeVisible();

  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(CREATE_INVOICE);
});

test("search_FieldName_OpensItsReferenceSection", async ({ page }) => {
  await page.goto("/invoicing");
  await page.waitForLoadState("networkidle");
  await page.keyboard.press("ControlOrMeta+k");
  await page.getByPlaceholder("Buscar").fill("codigoPorcentaje");

  await page.getByRole("dialog").getByText("codigoPorcentaje:").first().click();

  await expect(page).toHaveURL(`${CREATE_INVOICE}#request-body`);
});

test("reference_CreateInvoice_ListsHeadersErrorsAndGuides", async ({ page }) => {
  await page.goto(CREATE_INVOICE);

  await expect(page.getByRole("region", { name: "Cabeceras de respuesta" })).toContainText("Retry-After");
  await expect(page.getByRole("region", { name: "Códigos de error" })).toContainText("BUSINESS_KEY_CONFLICT");
  await expect(page.getByRole("navigation", { name: "Guías relacionadas" }).getByRole("link")).toHaveText([
    "Autenticación",
    "Numeración",
    "Emite tu primera factura",
    "Reintentos sin duplicados",
  ]);
});

PORTAL_PAGES.forEach((path) =>
  test(`page_${path}_OnPhone_HasNoHorizontalOverflow`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(path);

    const width = await page.evaluate(() => document.documentElement.scrollWidth);

    expect(width).toBeLessThanOrEqual(PHONE.width);
  }),
);

test("navigation_EveryInternalLink_Resolves", async ({ request }) => {
  const readLinks = async (path: string) =>
    [...(await (await request.get(path)).text()).matchAll(/href="(\/[^"#]*)/g)].map(([, link]) => link);
  const pages = [...new Set(await readLinks("/invoicing"))].filter((link) => link?.startsWith("/invoicing"));
  const links = (await Promise.all(pages.map((path) => readLinks(path ?? "")))).flat();

  const statuses = await Promise.all(
    [...new Set(links)].map(async (link) => [link, (await request.get(link ?? "")).status()]),
  );

  expect(statuses.length).toBeGreaterThan(6);
  expect(statuses.filter(([, status]) => status !== 200)).toEqual([]);
});

test("navigation_EveryAnchor_PointsToAnExistingSection", async ({ request }) => {
  const pages = new Map(
    await Promise.all(
      PORTAL_PAGES.map(async (path): Promise<[string, string]> => [path, await (await request.get(path)).text()]),
    ),
  );
  const broken = [...pages].flatMap(([path, html]) =>
    [...html.matchAll(/<a [^>]*href="([^"#]*)#([^"]+)"/g)]
      .filter(([, target = "", section = ""]) => !pages.get(target || path)?.includes(`id="${decodeURIComponent(section)}"`))
      .map(([, target, section]) => `${path} -> ${target}#${section}`),
  );

  expect(broken).toEqual([]);
});

test("metadata_EveryPage_DescribesItselfForSearchAndSharing", async ({ page }) => {
  const read = (selector: string) => page.locator(selector).first().getAttribute("content", { timeout: 1000 });
  const summaries = await PORTAL_PAGES.filter((path) => path !== "/404").reduce<Promise<string[][]>>(
    async (previous, path) => {
      const collected = await previous;
      await page.goto(path);
      return [
        ...collected,
        [
          await page.title(),
          (await read('meta[name="description"]')) ?? "",
          (await read('meta[property="og:title"]')) ?? "",
          (await read('meta[property="og:image"]')) ?? "",
        ],
      ];
    },
    Promise.resolve([]),
  );

  expect(summaries.flat().filter((value) => value === "")).toEqual([]);
  expect(new Set(summaries.map(([title]) => title)).size).toBe(summaries.length);
});

test("channel_Contract_DecidesSearchVisibilityAndPreviewNotice", async ({ page, request }) => {
  const isReleased = (process.env.CONTRACT_CHANNEL ?? "production") === "production";
  await page.goto("/invoicing");

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    isReleased ? "index, follow" : "noindex, nofollow",
  );
  expect((await (await request.get("/invoicing/primera-factura")).text()).includes("La API está en vista previa")).toBe(!isReleased);
  expect((await (await request.get("/robots.txt")).text()).includes("Sitemap")).toBe(isReleased);
});

test("copyButton_Click_CopiesTheVisibleCode", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(CREATE_INVOICE);

  await page.getByRole("button", { name: "Copiar", exact: true }).first().click();

  await expect(page.getByText("Copiado")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("curl --request POST");
});
