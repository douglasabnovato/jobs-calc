/* Painel no celular: o aviso não encosta no logo, e editar e excluir têm alvo de 44 px com o ícone dentro */
const { test, expect } = require("@playwright/test");
const { semRolagemLateral } = require("./largura");

test.beforeEach(async ({ context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
});

const cruza = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

for (const largura of [320, 375, 600, 770]) {
  test(`topo e ações do painel a ${largura} px`, async ({ page, baseURL }) => {
    await page.setViewportSize({ width: largura, height: 812 });
    const nome = `Painel ${largura} ${Date.now()}`;
    await page.request.post("/job", { form: { name: nome, "daily-hours": "2", "total-hours": "40" }, headers: { origin: baseURL } });
    await page.goto("/");
    const caixa = (s) => page.locator(s).first().boundingBox();
    const [logo, aviso, perfil] = [await caixa("#logo"), await caixa("#notification"), await caixa("#avatar-profile")];
    expect(cruza(logo, aviso)).toBe(false);
    expect(cruza(logo, perfil)).toBe(false);
    expect(cruza(aviso, perfil)).toBe(false);
    const botoes = page.locator("ul.cards li").first().locator(".actions .button");
    expect(await botoes.count()).toBe(2);
    for (const botao of await botoes.all()) {
      const b = await botao.boundingBox();
      const i = await botao.locator("img").boundingBox();
      expect(Math.round(b.width)).toBeGreaterThanOrEqual(44);
      expect(Math.round(b.height)).toBeGreaterThanOrEqual(44);
      expect(i.x >= b.x && i.x + i.width <= b.x + b.width + 0.5).toBe(true);
    }
    await semRolagemLateral(page);
  });
}
/* Fim de painel-celular.spec.js */
