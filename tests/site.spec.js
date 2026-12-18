// @ts-check
const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page }) => {
  // Fontes do Google não são necessárias para os testes.
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
});

test("abre sem erros de JavaScript", async ({ page }) => {
  const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  await page.goto("/");
  await expect(page).toHaveTitle(/Danielle Custodio Advocacia/);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  expect(erros).toEqual([]);
});

test("todas as imagens carregam", async ({ page }) => {
  await page.goto("/");
  const imagens = page.locator("img");
  const total = await imagens.count();
  expect(total).toBeGreaterThan(0);
  for (let i = 0; i < total; i++) {
    const img = imagens.nth(i);
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0))
      .toBe(true);
  }
});

test("todas as seções do menu existem", async ({ page }) => {
  await page.goto("/");
  for (const id of ["inicio", "sobre", "areas", "metodo", "duvidas", "conteudo", "contato"]) {
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }
});

test("formulário monta a mensagem sem enviar nada", async ({ page }) => {
  const requisicoes = [];
  await page.goto("/");
  page.on("request", (r) => requisicoes.push(r.url()));

  await page.fill("#f-nome", "Maria Teste");
  await page.fill("#f-plat", "Instagram");
  await page.selectOption("#f-tipo", "Conta banida ou suspensa");
  await page.fill("#f-relato", "Minha conta foi suspensa ontem.");
  await page.click("#msgform button[type=submit]");

  const texto = page.locator("#outtext");
  await expect(texto).toBeVisible();
  await expect(texto).toContainText("Meu nome é Maria Teste");
  await expect(texto).toContainText("Conta banida ou suspensa (Instagram)");
  await expect(texto).toContainText("Minha conta foi suspensa ontem.");
  expect(requisicoes.filter((u) => !u.startsWith("http://localhost"))).toEqual([]);
});

test("checklist conta os itens marcados", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#count")).toHaveText("0 de 6");
  await page.locator("#slots input").first().check({ force: true });
  await expect(page.locator("#count")).toHaveText("1 de 6");
});

test("links de contato apontam para os perfis certos", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('a[href="https://wa.me/5555992069011"]').first()).toBeAttached();
  await expect(page.locator('a[href="https://instagram.com/daniellecustodio.adv"]').first()).toBeAttached();
  await expect(page.locator('a[href^="https://www.tiktok.com/@daniellecustodio.adv"]').first()).toBeAttached();
});

test("links externos abrem com segurança", async ({ page }) => {
  await page.goto("/");
  const inseguros = await page.$$eval('a[target="_blank"]', (as) =>
    as.filter((a) => !/noopener/.test(a.rel)).map((a) => a.href)
  );
  expect(inseguros).toEqual([]);
});

test("não tem rolagem para o lado", async ({ page }) => {
  await page.goto("/");
  const sobra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(sobra).toBeLessThanOrEqual(1);
});

// Pendência: o botão do banner ainda aponta para uma página do Claude.
// Quando trocar o link, remova o ".fixme" para o teste passar a valer.
test.fixme("nenhum link aponta para o Claude", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('a[href*="claude.ai"]')).toHaveCount(0);
});
