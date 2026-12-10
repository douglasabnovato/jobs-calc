/* Largura de celular (#36): a tela não rola para o lado, nada passa da borda, nenhuma caixa
   com overflow hidden ou clip corta o conteúdo e toda caixa que rola por dentro recebe o foco do teclado.
   Compara com document.documentElement.clientWidth, e não com window.innerWidth: no celular
   emulado o Chrome afasta o zoom, e o innerWidth cresce junto com o conteúdo largo */
const { expect } = require("@playwright/test");

async function semRolagemLateral(page, tela) {
  const medida = await page.evaluate(() => {
    const raiz = document.documentElement;
    const nome = (el) => `${el.tagName.toLowerCase()}${typeof el.className === "string" && el.className ? `.${el.className.split(" ")[0]}` : ""}`;
    const ox = (el) => getComputedStyle(el).overflowX;
    const rola = (el) => ["auto", "scroll"].includes(ox(el));
    const dentroDeRolavel = (el) => {
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (rola(p)) return true;
      return false;
    };
    const todos = [...document.body.querySelectorAll("*")];
    return {
      conteudo: raiz.scrollWidth,
      janela: raiz.clientWidth,
      largos: todos.filter((el) => el.getBoundingClientRect().right > raiz.clientWidth + 1 && !dentroDeRolavel(el)).map(nome).slice(0, 5),
      /* Ficam fora: caixas de 1 px (texto só para leitor de tela), reticências de propósito
         (text-overflow: ellipsis) e elementos substituídos, como a imagem quebrada que mostra o alt (R19 do #41).
         Campos de texto também ficam de fora: o texto longo rola dentro do campo, pelo cursor (#42).
         Um input de botão (submit, button, reset, image) não rola por dentro, e o corte nele conta (R19 de QA do #43) */
      cortados: todos
        .filter((el) => ["hidden", "clip"].includes(ox(el)) && el.clientWidth > 1 && el.scrollWidth > el.clientWidth + 1)
        .filter((el) => getComputedStyle(el).textOverflow !== "ellipsis" && !["IMG", "VIDEO", "IFRAME", "SVG", "CANVAS", "svg", "TEXTAREA", "SELECT"].includes(el.tagName))
        .filter((el) => el.tagName !== "INPUT" || ["submit", "button", "reset", "image"].includes(el.type))
        .map(nome).slice(0, 5),
      semTeclado: todos.filter((el) => rola(el) && el.scrollWidth > el.clientWidth + 1 && el.tabIndex < 0).map(nome).slice(0, 5),
    };
  });
  expect(medida.conteudo, `${tela}: a página rola para o lado em ${medida.janela} px`).toBeLessThanOrEqual(medida.janela);
  expect(medida.largos, `${tela}: passam da borda da tela`).toEqual([]);
  expect(medida.cortados, `${tela}: caixa com overflow hidden ou clip corta o conteúdo`).toEqual([]);
  expect(medida.semTeclado, `${tela}: caixa com rolagem precisa de tabindex="0"`).toEqual([]);
}

module.exports = { semRolagemLateral };
/* Fim de largura.js */
