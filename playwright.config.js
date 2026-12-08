/* Testes de interface (Playwright): sobem o app com um banco novo em pasta temporária */
const os = require("os");
const path = require("path");
const { defineConfig, devices } = require("@playwright/test");

const PORT = Number(process.env.E2E_PORT) || 3210;
const DATABASE_FILE = path.join(os.tmpdir(), `jobs-calc-e2e-${Date.now()}.sqlite`);

module.exports = defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    /* Sem animação de entrada: o axe mede o contraste com a opacidade final */
    reducedMotion: "reduce",
    /* Fora do CI dá para apontar um Chromium já instalado (PW_CHROMIUM) */
    launchOptions: process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
  },
  /* O app não tem tema escuro próprio (nenhum prefers-color-scheme no CSS):
     um projeto com colorScheme "dark" só repetia a tela clara e saiu em 16/11/2026 */
  /* Celular (#36): o axe e a largura também em 412 px; o Pixel 7 roda no mesmo Chromium do CI.
     O celular-320 (#42) é o mesmo aparelho com a janela de 320 px */
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], colorScheme: "light" } },
    { name: "celular", use: { ...devices["Pixel 7"], colorScheme: "light" } },
    /* Reflow a 320 px CSS, a medida da WCAG 1.4.10 (#42) */
    { name: "celular-320", use: { ...devices["Pixel 7"], viewport: { width: 320, height: 640 }, colorScheme: "light" } },
  ],
  webServer: {
    command: "node src/server.js",
    url: `http://localhost:${PORT}/health`,
    reuseExistingServer: false,
    env: { PORT: String(PORT), DATABASE_FILE },
  },
});
/* Fim de playwright.config.js */
