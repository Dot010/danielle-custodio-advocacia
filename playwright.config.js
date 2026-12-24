// @ts-check
const { defineConfig, devices } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./tests",
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: "http://localhost:3000" },
  projects: [
    { name: "computador", use: { ...devices["Desktop Chrome"] } },
    { name: "celular", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    // Gera os artigos de exemplo (tests/fixtures/artigos) sem mexer no sitemap.xml.
    command: "node scripts/gerar-artigos.mjs && npx serve . -l 3000",
    env: { ARTIGOS_DIR: "tests/fixtures/artigos", SEM_SITEMAP: "1" },
    cwd: __dirname,
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },
});
