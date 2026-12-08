/* Fundo inerte com o <dialog> nativo (#30, antes #19). O showModal() não liga a propriedade "inert" do fundo:
   o navegador deixa o fundo inerte por estar o diálogo no modo modal. Por isso o teste confere o comportamento:
   o diálogo é :modal, o clique no cabeçalho cai no fundo escuro do diálogo e o Tab não leva o foco ao fundo */
const { expect } = require("@playwright/test");

/* Espera o foco em "Cancelar"; dá 3 Tabs (Excluir job, a página ou o navegador, Cancelar de novo) sem o foco sair para o fundo */
async function fundoInerte(page) {
  const dialogo = page.locator("dialog.modal");
  expect(await dialogo.evaluate((d) => d.matches(":modal")), "o diálogo abre no modo modal").toBe(true);
  /* Centralizado na janela, como o modal feito à mão: o reset global de margin já o jogou no canto (#30) */
  const centro = await dialogo.evaluate((d) => { const c = d.getBoundingClientRect(); return [c.left + c.width / 2 - innerWidth / 2, c.top + c.height / 2 - innerHeight / 2]; });
  expect(centro.map((v) => Math.abs(v) <= 2), "o diálogo fica no centro da janela").toEqual([true, true]);
  expect(await page.evaluate(cliqueNoCabecalho), "o clique no cabeçalho cai no fundo do diálogo").toBe("dialog");
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press("Tab");
    const fundo = await page.evaluate(() => Boolean(document.activeElement.closest("body > header, body > .container")));
    expect(fundo, "o Tab levou o foco para o fundo").toBe(false);
  }
  await expect(dialogo.getByRole("button", { name: "Cancelar" })).toBeFocused();
}

/* Com o diálogo fechado, o cabeçalho volta a receber o clique */
async function fundoLivre(page) {
  expect(await page.evaluate(cliqueNoCabecalho), "o cabeçalho volta a receber o clique").toBe("header");
}

/* O que fica sob um ponto do cabeçalho: o diálogo (com o fundo dele) ou o próprio cabeçalho */
function cliqueNoCabecalho() {
  const caixa = document.querySelector("body > header").getBoundingClientRect();
  const el = document.elementFromPoint(caixa.left + 10, caixa.top + 10);
  if (el && el.closest("dialog")) return "dialog";
  return el && el.closest("body > header") ? "header" : String(el && el.tagName);
}

module.exports = { fundoInerte, fundoLivre };
/* Fim de dialogo.js */
