// @ts-check
const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;

// A tela PRESS START cobre a página por ~1 s; nos testes do site, pula a introdução.
async function entrar(page, caminho = "/") {
  await page.goto(caminho);
  const pular = page.getByRole("button", { name: "Pular introdução" });
  if (await pular.count()) await pular.click();
  await page.locator("#press-start").waitFor({ state: "detached" });
}


test.beforeEach(async ({ page }) => {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
});

for (const caminho of ["/", "/404.html", "/politica-de-privacidade.html", "/fui-banido", "/criador-de-conteudo", "/artigos/", "/artigos/exemplo-conta-banida"]) {
  test(`sem problemas de acessibilidade (WCAG 2.1 AA) em ${caminho}`, async ({ page }) => {
    await (caminho === "/" ? entrar(page) : page.goto(caminho));
    const resultado = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const resumo = resultado.violations.map(
      (v) => `${v.id} (${v.impact}): ${v.help} → ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`
    );
    expect(resumo, resumo.join("\n")).toEqual([]);
  });
}

test("tela de introdução sem problemas de acessibilidade", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#press-start")).toBeVisible();
  const resultado = await new AxeBuilder({ page })
    .include("#press-start")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const resumo = resultado.violations.map((v) => `${v.id}: ${v.help}`);
  expect(resumo, resumo.join("\n")).toEqual([]);
});
