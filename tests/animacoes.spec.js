// @ts-check
const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page }) => {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
});

test("tela PRESS START aparece e some sozinha em cerca de 1 segundo", async ({ page }) => {
  await page.goto("/");
  const tela = page.locator("#press-start");
  await expect(tela).toBeVisible();
  await expect(tela.getByText("PRESS START")).toBeVisible();
  await expect(tela).toHaveCount(0, { timeout: 3000 });
});

test("botão Pular fecha a tela na hora", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Pular introdução" }).click();
  await expect(page.locator("#press-start")).toHaveCount(0, { timeout: 1000 });
});

test("tecla Esc também pula a introdução", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#press-start")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#press-start")).toHaveCount(0, { timeout: 1000 });
});

test("aparece de novo a cada visita", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#press-start")).toHaveCount(0, { timeout: 3000 });
  await page.reload();
  await expect(page.locator("#press-start")).toBeVisible();
});

test("cards das áreas aparecem ao rolar", async ({ page }) => {
  await page.goto("/");
  await page.locator("#areas").scrollIntoViewIfNeeded();
  const cards = page.locator("#areas .area");
  await expect(cards.first()).toHaveClass(/visivel/);
  await expect(cards.first()).toHaveCSS("opacity", "1", { timeout: 2000 });
});

test("ao fim da página, nenhum item fica escondido", async ({ page }) => {
  await page.goto("/");
  const altura = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= altura; y += 400) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(60);
  }
  await expect(page.locator(".revelar:not(.visivel)")).toHaveCount(0);
});

test("barra de HP enche conforme os itens são marcados", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Pular introdução" }).click();
  await page.locator("#slots").scrollIntoViewIfNeeded();
  await page.locator("#slots input").first().check({ force: true });
  await expect(page.locator("#barra")).toHaveAttribute("style", /width: 16\.6/);
});

test.describe("com 'reduzir movimento' ligado", () => {
  test.use({ reducedMotion: "reduce" });

  test("não mostra a introdução nem esconde conteúdo", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#press-start")).toHaveCount(0);
    await expect(page.locator(".revelar")).toHaveCount(0);
    await expect(page.locator("#areas .area").first()).toHaveCSS("opacity", "1");
  });
});

test("sem JavaScript, a introdução some sozinha e o conteúdo aparece", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto("http://localhost:3000/");
  await page.waitForTimeout(3000);
  await expect(page.locator("#press-start")).toBeHidden();
  await expect(page.locator("#areas .area").first()).toHaveCSS("opacity", "1");
  await ctx.close();
});
