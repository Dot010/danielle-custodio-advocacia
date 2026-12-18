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

test("formulário abre o WhatsApp com a mensagem pronta", async ({ page, context }) => {
  const requisicoes = [];
  await page.goto("/");
  page.on("request", (r) => requisicoes.push(r.url()));

  await page.fill("#f-nome", "Maria Teste");
  await page.fill("#f-plat", "Instagram");
  await page.selectOption("#f-tipo", "Conta banida ou suspensa");
  await page.fill("#f-relato", "Minha conta foi suspensa ontem.");

  // O WhatsApp abre numa nova aba; o teste só confere o endereço, sem acessar o site.
  let pedido = "";
  await context.route("https://wa.me/**", (r) => {
    pedido = r.request().url();
    return r.abort();
  });
  await page.click("#msgform button[type=submit]");
  await expect.poll(() => pedido).not.toBe("");
  const url = new URL(pedido);
  expect(url.origin + url.pathname).toBe("https://wa.me/5555992069011");
  const texto = url.searchParams.get("text");
  expect(texto).toContain("Meu nome é Maria Teste");
  expect(texto).toContain("Conta banida ou suspensa (Instagram)");
  expect(texto).toContain("Minha conta foi suspensa ontem.");

  // A mensagem também aparece na página, com o botão de reserva e o de copiar.
  await expect(page.locator("#outtext")).toContainText("Meu nome é Maria Teste");
  await expect(page.locator("#wabtn")).toHaveAttribute("href", pedido);
  await expect(page.locator("#copybtn")).toBeVisible();

  // Nenhum dado do formulário vai para servidor nenhum além do próprio site.
  expect(requisicoes.filter((u) => !u.startsWith("http://localhost"))).toEqual([]);
});

test("nome é obrigatório antes de enviar", async ({ page, context }) => {
  await page.goto("/");
  let abriu = false;
  context.on("page", () => (abriu = true));
  await page.click("#msgform button[type=submit]");
  await page.waitForTimeout(300);
  expect(abriu).toBe(false);
  await expect(page.locator("#out")).toBeHidden();
});

test("botão flutuante de WhatsApp aparece e leva ao número certo", async ({ page }) => {
  await page.goto("/");
  const botao = page.getByRole("link", { name: "Conversar com a Dra. Danielle pelo WhatsApp" });
  await expect(botao).toBeVisible();
  await expect(botao).toHaveAttribute("href", /^https:\/\/wa\.me\/5555992069011\?text=/);
  await page.mouse.wheel(0, 3000);
  await expect(botao).toBeInViewport();
});

test("prévia de link usa endereços completos", async ({ page }) => {
  await page.goto("/");
  for (const prop of ["og:image", "og:url"]) {
    await expect(page.locator(`meta[property="${prop}"]`)).toHaveAttribute("content", /^https:\/\//);
  }
  const resp = await page.request.get("/assets/img/og-imagem.jpg");
  expect(resp.ok()).toBe(true);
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

test("card SOS BAN leva ao guia", async ({ page }) => {
  await page.goto("/");
  const card = page.locator("a.ban-card");
  await expect(card).toHaveAttribute("href", "https://claude.ai/artifact/N1AiSCKA6TaiQVned4z3Bi");
  await expect(card).toHaveAttribute("rel", /noopener/);
  await expect(card).toContainText("Abrir guia");
});
