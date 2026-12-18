// @ts-check
const { test, expect } = require("@playwright/test");

const paginas = [
  { caminho: "/fui-banido", titulo: "Fui banido, e agora?", texto: "Minha conta foi banida" },
  { caminho: "/criador-de-conteudo", titulo: "O mínimo de direito que todo criador precisa saber.", texto: "Sou criador de conteúdo" },
];

for (const p of paginas) {
  test.describe(p.caminho, () => {
    test("abre sem erros e com o título certo", async ({ page }) => {
      const erros = [];
      page.on("pageerror", (e) => erros.push(e.message));
      await page.goto(p.caminho);
      await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.titulo);
      expect(erros).toEqual([]);
    });

    test("todas as imagens carregam", async ({ page }) => {
      await page.goto(p.caminho);
      // Só as imagens visíveis: no celular um dos logos fica escondido de propósito.
      for (const img of await page.locator("img:visible").all()) {
        await img.scrollIntoViewIfNeeded();
        await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
      }
    });

    test("botões de WhatsApp levam ao número da Dra. Danielle com mensagem pronta", async ({ page }) => {
      await page.goto(p.caminho);
      const links = page.locator('a[href^="https://wa.me/"]');
      expect(await links.count()).toBeGreaterThan(0);
      for (const href of await links.evaluateAll((as) => as.map((a) => a.href))) {
        const url = new URL(href);
        expect(url.pathname).toBe("/555592090211");
        expect(url.searchParams.get("text")).toContain(p.texto);
      }
    });

    test("mostra o e-mail que existe", async ({ page }) => {
      await page.goto(p.caminho);
      await expect(page.locator("body")).toContainText("advdaniellecustodio@gmail.com");
      await expect(page.locator("body")).not.toContainText("contato@daniellecustodio");
    });

    test("logo volta para a página inicial", async ({ page }) => {
      await page.goto(p.caminho);
      await page.getByRole("link", { name: /página inicial/ }).first().click();
      await expect(page).toHaveURL(/\/$/);
    });

    test("não tem rolagem para o lado", async ({ page }) => {
      await page.goto(p.caminho);
      const sobra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(sobra).toBeLessThanOrEqual(1);
    });
  });
}

test("guia do criador leva ao guia SOS Ban", async ({ page }) => {
  await page.goto("/criador-de-conteudo");
  await page.getByRole("link", { name: /guia SOS Ban/i }).click();
  await expect(page).toHaveURL(/\/fui-banido$/);
});

test("checklist de provas lembra os itens marcados", async ({ page }) => {
  await page.goto("/fui-banido");
  const primeiro = page.locator(".check input").first();
  await primeiro.check({ force: true });
  await page.reload();
  await expect(page.locator(".check input").first()).toBeChecked();
});

test.describe("guia do criador em PDF", () => {
  test("botões baixam o PDF com o nome certo", async ({ page }) => {
    await page.goto("/criador-de-conteudo");
    const botoes = page.getByRole("link", { name: "Baixar guia em PDF" });
    await expect(botoes).toHaveCount(2);
    for (const botao of await botoes.all()) {
      await botao.scrollIntoViewIfNeeded();
      const [download] = await Promise.all([page.waitForEvent("download"), botao.click()]);
      expect(download.suggestedFilename()).toBe("Guia-do-Criador-Danielle-Custodio.pdf");
    }
  });

  test("o arquivo existe e é um PDF", async ({ request }) => {
    const resp = await request.get("/assets/docs/Guia-do-Criador-Danielle-Custodio.pdf");
    expect(resp.ok()).toBe(true);
    const corpo = await resp.body();
    expect(corpo.subarray(0, 5).toString()).toBe("%PDF-");
  });
});
