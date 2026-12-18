// @ts-check
const { test, expect } = require("@playwright/test");
// A tela PRESS START cobre a página por ~1 s; nos testes do site, pula a introdução.
async function entrar(page, caminho = "/") {
  await page.goto(caminho);
  const pular = page.getByRole("button", { name: "Pular introdução" });
  if (await pular.count()) await pular.click();
  await page.locator("#press-start").waitFor({ state: "detached" });
}


test.beforeEach(async ({ page }) => {
  // Fontes do Google não são necessárias para os testes.
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
});

test("abre sem erros de JavaScript", async ({ page }) => {
  const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  await entrar(page);
  await expect(page).toHaveTitle(/Danielle Custodio Advocacia/);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  expect(erros).toEqual([]);
});

test("todas as imagens carregam", async ({ page }) => {
  await entrar(page);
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
  await entrar(page);
  for (const id of ["inicio", "sobre", "areas", "metodo", "duvidas", "conteudo", "contato"]) {
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }
});

test("formulário abre o WhatsApp com a mensagem pronta", async ({ page, context }) => {
  const requisicoes = [];
  await entrar(page);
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
  expect(url.origin + url.pathname).toBe("https://wa.me/555592090211");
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
  await entrar(page);
  let abriu = false;
  context.on("page", () => (abriu = true));
  await page.click("#msgform button[type=submit]");
  await page.waitForTimeout(300);
  expect(abriu).toBe(false);
  await expect(page.locator("#out")).toBeHidden();
});

test("botão flutuante de WhatsApp aparece e leva ao número certo", async ({ page }) => {
  await entrar(page);
  const botao = page.getByRole("link", { name: "Conversar com a Dra. Danielle pelo WhatsApp" });
  await expect(botao).toBeVisible();
  await expect(botao).toHaveAttribute("href", /^https:\/\/wa\.me\/555592090211\?text=/);
  await page.mouse.wheel(0, 3000);
  await expect(botao).toBeInViewport();
});

test("prévia de link usa endereços completos", async ({ page }) => {
  await entrar(page);
  for (const prop of ["og:image", "og:url"]) {
    await expect(page.locator(`meta[property="${prop}"]`)).toHaveAttribute("content", /^https:\/\//);
  }
  const resp = await page.request.get("/assets/img/og-imagem.jpg");
  expect(resp.ok()).toBe(true);
});

test("checklist conta os itens marcados", async ({ page }) => {
  await entrar(page);
  await expect(page.locator("#count")).toHaveText("0 de 6");
  await page.locator("#slots input").first().check({ force: true });
  await expect(page.locator("#count")).toHaveText("1 de 6");
});

test("links de contato apontam para os perfis certos", async ({ page }) => {
  await entrar(page);
  await expect(page.locator('a[href="https://wa.me/555592090211"]').first()).toBeAttached();
  await expect(page.locator('a[href="https://instagram.com/daniellecustodio.adv"]').first()).toBeAttached();
  await expect(page.locator('a[href^="https://www.tiktok.com/@daniellecustodio.adv"]').first()).toBeAttached();
});

test("links externos abrem com segurança", async ({ page }) => {
  await entrar(page);
  const inseguros = await page.$$eval('a[target="_blank"]', (as) =>
    as.filter((a) => !/noopener/.test(a.rel)).map((a) => a.href)
  );
  expect(inseguros).toEqual([]);
});

test("não tem rolagem para o lado", async ({ page }) => {
  await entrar(page);
  const sobra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(sobra).toBeLessThanOrEqual(1);
});

test("seção Guias gratuitos mostra os dois banners depois do Como trabalho", async ({ page }) => {
  await entrar(page);
  const ordem = await page.$$eval("main > section, body > section", (ss) => ss.map((s) => s.id));
  expect(ordem.indexOf("guias")).toBe(ordem.indexOf("metodo") + 1);
  await expect(page.locator("#metodo .ban-card")).toHaveCount(0);
  await expect(page.locator("#guias .guia-card")).toHaveCount(2);
});

test("banner SOS BAN leva à página Fui banido", async ({ page }) => {
  await entrar(page);
  const banner = page.locator("a.guia-ban");
  await expect(banner).toHaveAttribute("href", "/fui-banido");
  await banner.click();
  await expect(page).toHaveURL(/\/fui-banido$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Fui banido, e agora?");
});

test("banner do guia do criador leva à página do criador", async ({ page }) => {
  await entrar(page);
  const banner = page.locator("a.guia-criador");
  await expect(banner).toHaveAttribute("href", "/criador-de-conteudo");
  await banner.click();
  await expect(page).toHaveURL(/\/criador-de-conteudo$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("O mínimo de direito");
});

test("nenhum link aponta para o Claude", async ({ page }) => {
  for (const caminho of ["/", "/fui-banido", "/criador-de-conteudo"]) {
    await page.goto(caminho);
    await expect(page.locator('a[href*="claude.ai"]')).toHaveCount(0);
  }
});

test("e-mail de contato é o que existe", async ({ page }) => {
  await entrar(page);
  await expect(page.locator("#contato")).toContainText("advdaniellecustodio@gmail.com");
  await expect(page.locator("body")).not.toContainText("contato@daniellecustodio");
});

test("card Criadores e streamers leva ao guia do criador", async ({ page }) => {
  await entrar(page);
  const link = page.getByRole("link", { name: /Ver o guia do criador/ });
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/\/criador-de-conteudo$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("O mínimo de direito");
});
