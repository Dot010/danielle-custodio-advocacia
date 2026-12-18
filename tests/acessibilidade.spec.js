// @ts-check
const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;

test.beforeEach(async ({ page }) => {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
});

for (const caminho of ["/", "/404.html", "/politica-de-privacidade.html"]) {
  test(`sem problemas de acessibilidade (WCAG 2.1 AA) em ${caminho}`, async ({ page }) => {
    await page.goto(caminho);
    const resultado = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const resumo = resultado.violations.map(
      (v) => `${v.id} (${v.impact}): ${v.help} → ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`
    );
    expect(resumo, resumo.join("\n")).toEqual([]);
  });
}
