// @ts-check
// Área de artigos. Os testes usam os artigos de exemplo de tests/fixtures/artigos
// (o playwright.config.js gera as páginas com eles antes de abrir o servidor).
const { test, expect } = require("@playwright/test");

test("lista mostra os artigos publicados e esconde os rascunhos", async ({ page }) => {
  await page.goto("/artigos/");
  await expect(page).toHaveTitle("Artigos | Danielle Custodio Advocacia");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const cartoes = page.locator(".cartao-artigo");
  await expect(cartoes).toHaveCount(1);
  await expect(cartoes.first()).toContainText("Exemplo: minha conta foi banida, e agora?");
  await expect(cartoes.first()).toContainText("20 de dezembro de 2026");
  await expect(page.getByText("Rascunho que não aparece")).toHaveCount(0);
});

test("o cartão leva para o artigo", async ({ page }) => {
  await page.goto("/artigos/");
  await page.getByRole("link", { name: "Exemplo: minha conta foi banida, e agora?" }).click();
  await expect(page).toHaveURL(/\/artigos\/exemplo-conta-banida$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Exemplo: minha conta foi banida, e agora?");
});

test("página do artigo monta o texto do painel", async ({ page }) => {
  const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  page.on("dialog", (d) => { erros.push("dialog: " + d.message()); d.dismiss(); });
  await page.goto("/artigos/exemplo-conta-banida");
  const corpo = page.locator(".artigo-corpo");
  await expect(corpo.locator("strong")).toHaveText("artigo de exemplo");
  await expect(corpo.locator("h2")).toHaveText("O que fazer primeiro");
  await expect(corpo.locator("ol > li")).toHaveCount(2);
  await expect(corpo.locator("ul > li")).toHaveCount(2);
  await expect(corpo.locator("blockquote")).toContainText("Uma citação em destaque.");
  // Link externo abre em outra aba.
  await expect(corpo.getByRole("link", { name: "link externo" })).toHaveAttribute("target", "_blank");
  // HTML digitado no texto aparece como texto, nunca como código.
  await expect(corpo).toContainText('<script>alert("x")</script>');
  await expect(page.locator(".artigo-corpo script")).toHaveCount(0);
  // Capa, data, aviso e contato.
  await expect(page.locator(".artigo-capa img")).toHaveAttribute("alt", "Danielle Custodio no escritório");
  await expect(page.locator(".artigo-meta time")).toHaveAttribute("datetime", "2026-12-20");
  await expect(page.locator(".artigo-contato")).toContainText("não substitui uma consulta");
  await expect(page.locator(".artigo-contato a")).toHaveAttribute("href", /^https:\/\/wa\.me\/555592090211\?text=/);
  await expect(page.locator("footer")).toContainText("OAB/RS 136.865");
  expect(erros).toEqual([]);
});

test("artigo tem dados para o Google", async ({ page }) => {
  await page.goto("/artigos/exemplo-conta-banida");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://daniellecustodio.com.br/artigos/exemplo-conta-banida");
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
  const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() || "{}");
  expect(ld["@type"]).toBe("Article");
  expect(ld.author.name).toBe("Danielle Custodio");
});

test("menu do site tem o link Artigos", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/politica-de-privacidade.html");
  await expect(page.getByRole("navigation", { name: "Seções" }).getByRole("link", { name: "Artigos" })).toHaveAttribute("href", "/artigos/");
});

test("link de convite do painel vai da página inicial para /admin/", async ({ page }) => {
  // Bloqueia o painel de verdade (scripts externos): só confere o redirecionamento.
  await page.route("**/admin/**", (r) => r.fulfill({ status: 200, contentType: "text/html", body: "<title>painel</title>" }));
  await page.goto("/#invite_token=abc123");
  await expect(page).toHaveURL(/\/admin\/#invite_token=abc123$/);
});

test("painel tem configuração e não aparece no Google", async ({ page, request }) => {
  const config = await request.get("/admin/config.yml");
  expect(config.ok()).toBeTruthy();
  const texto = await config.text();
  expect(texto).toContain("name: git-gateway");
  expect(texto).toContain("folder: conteudo/artigos");
  await page.route(/unpkg\.com|identity\.netlify\.com/, (r) => r.abort());
  await page.goto("/admin/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
});

test("página inicial leva aos artigos, também no celular", async ({ page }) => {
  await page.goto("/");
  const secao = page.locator("#artigos-recentes");
  await expect(secao.getByRole("link", { name: /Ver todos os artigos/ })).toHaveAttribute("href", "/artigos/");
  await expect(secao.locator(".cartao-artigo")).toHaveCount(1);
  await expect(secao.getByRole("link", { name: "Exemplo: minha conta foi banida, e agora?" })).toHaveAttribute("href", "/artigos/exemplo-conta-banida");
});

test("artigo mostra a caixa da autora", async ({ page }) => {
  await page.goto("/artigos/exemplo-conta-banida");
  const autora = page.getByRole("complementary", { name: "Sobre a autora" });
  await expect(autora).toContainText("Danielle Custodio");
  await expect(autora).toContainText("OAB/RS");
  await expect(autora).not.toContainText(/especialista/i);
});
