/* axe nas telas do fluxo, com e sem a confirmação de exclusão aberta */
const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;
const { semRolagemLateral } = require("./largura");

/* Sem rede externa (fontes, imagens de exemplo): o teste depende só do app local */
test.beforeEach(async ({ context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
});

/* Cria um job pela rota, como o formulário do próprio site: o sameOrigin recusa POST sem Origin (#21) */
async function criarJob(page, baseURL, nome) {
  const res = await page.request.post("/job", { headers: { Origin: baseURL }, form: { name: nome, "daily-hours": "1", "total-hours": "2" }, maxRedirects: 0 });
  expect(res.status()).toBe(303);
}

/* Falha com a lista de violações de qualquer gravidade */
async function semViolacoes(page, escopo) {
  const builder = new AxeBuilder({ page });
  if (escopo) builder.include(escopo);
  const { violations } = await builder.analyze();
  expect(violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  await semRolagemLateral(page, new URL(page.url()).pathname);
}

for (const rota of ["/", "/job", "/profile", "/rota-que-nao-existe"]) {
  test(`axe sem violações em ${rota}`, async ({ page, baseURL }, info) => {
    /* No painel, garante ao menos um card para o axe medir */
    const card = `Card do axe ${info.project.name}`;
    if (rota === "/") await criarJob(page, baseURL, card);
    await page.goto(rota);
    if (rota === "/") await expect(page.locator("li.card", { hasText: card })).toHaveCount(1);
    await semViolacoes(page);
  });
}


/* Com a confirmação aberta, o fundo fica inerte (#19): o axe roda sem escopo e trata o fundo inerte como oculto */
test("axe sem violações na confirmação de exclusão aberta", async ({ page, baseURL }, info) => {
  const nome = `Job do axe ${info.project.name}`;
  await criarJob(page, baseURL, nome);
  await page.goto("/");
  await page.locator("li.card", { hasText: nome }).locator("button.delete").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await semViolacoes(page);
});
/* Alvo de toque (WCAG 2.5.5, R19 de UX/UI do #43): o botão do painel tem pelo menos 44 px de altura em todo projeto */
test("botão Adicionar novo job com pelo menos 44 px de altura", async ({ page }) => {
  await page.goto("/");
  const caixa = await page.getByRole("link", { name: "Adicionar novo job" }).boundingBox();
  expect(caixa.height).toBeGreaterThanOrEqual(44);
});
/* Celular (#44): em /job e /job/:id, 1 coluna com os campos a 100% e a mesma margem à esquerda, o cartão do valor
   alinhado ao formulário e campos, Salvar e Excluir com pelo menos 44 px. No computador o desenho não muda: o teste não roda */
for (const tela of ["novo", "edição"]) {
  test(`${tela} do job em 1 coluna, alinhado e com alvos de 44 px no celular`, async ({ page, baseURL }, testInfo) => {
    test.skip(page.viewportSize().width > 800, "só no celular");
    if (tela === "edição") {
      await criarJob(page, baseURL, "Site da padaria com um nome bem comprido");
      await page.goto("/");
      await page.getByRole("link", { name: /Editar/ }).first().click();
      await expect(page).toHaveURL(/\/job\/\d+$/);
    } else {
      await page.goto("/job");
    }
    const m = await page.evaluate(() => {
      const caixa = (el) => { const r = el.getBoundingClientRect(); return { esquerda: r.left, largura: r.width, altura: r.height, topo: r.top, base: r.bottom }; };
      const conteudo = document.querySelector("form fieldset .separator");
      return {
        base: caixa(conteudo),
        campos: [...document.querySelectorAll("form input:not([type=hidden])")].map((el) => ({ ...caixa(el), rotulo: caixa(document.querySelector(`label[for="${el.id}"]`)) })),
        cartao: caixa(document.querySelector("aside.card")),
        botoes: [...document.querySelectorAll("aside .button")].map(caixa)
      };
    });
    testInfo.annotations.push({ type: "medidas", description: JSON.stringify(m) });
    expect(m.campos).toHaveLength(3);
    for (const c of m.campos) {
      expect(Math.abs(c.esquerda - m.base.esquerda)).toBeLessThanOrEqual(1);
      expect(Math.abs(c.largura - m.base.largura)).toBeLessThanOrEqual(1);
      expect(c.altura).toBeGreaterThanOrEqual(44);
    }
    /* Um campo embaixo do outro, com espaço entre eles (R19 de QA) */
    for (let i = 1; i < m.campos.length; i += 1) expect(m.campos[i].rotulo.topo - m.campos[i - 1].base).toBeGreaterThanOrEqual(12);
    expect(Math.abs(m.cartao.esquerda - m.base.esquerda)).toBeLessThanOrEqual(1);
    expect(Math.abs(m.cartao.largura - m.base.largura)).toBeLessThanOrEqual(1);
    expect(m.botoes).toHaveLength(2);
    for (const b of m.botoes) expect(b.altura).toBeGreaterThanOrEqual(44);
    expect(Math.min(...m.botoes.map((b) => b.largura))).toBeGreaterThanOrEqual(44);
  });
}
/* Tablet (R19 de UX/UI do #46): de 600 a 800 px, os campos não esticam; formulário e cartão param juntos em 32rem */
test("novo job a 700 px com formulário e cartão em 32rem", async ({ page }) => {
  test.skip(page.viewportSize().width > 800, "só nos projetos de celular");
  await page.setViewportSize({ width: 700, height: 900 });
  await page.goto("/job");
  const m = await page.evaluate(() => {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const largura = (s) => document.querySelector(s).getBoundingClientRect().width;
    return { limite: 32 * rem, campo: largura("#name"), cartao: largura("aside.card") };
  });
  expect(m.campo).toBeLessThanOrEqual(m.limite + 1);
  expect(Math.abs(m.cartao - m.campo)).toBeLessThanOrEqual(1);
});
/* No computador o desenho não muda (R19 de QA): horas lado a lado e o cartão à direita do formulário, com a margem de 8rem */
test("novo job no computador com as horas lado a lado e o cartão ao lado", async ({ page }) => {
  test.skip(page.viewportSize().width <= 800, "só no computador");
  await page.goto("/job");
  const m = await page.evaluate(() => {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const r = (s) => document.querySelector(s).getBoundingClientRect();
    return { rem, diario: r("#daily-hours"), total: r("#total-hours"), form: r("main"), cartao: r("aside.card"), margem: parseFloat(getComputedStyle(document.querySelector("aside.card")).marginLeft) };
  });
  expect(Math.abs(m.diario.top - m.total.top)).toBeLessThanOrEqual(1);
  expect(m.total.left).toBeGreaterThan(m.diario.right);
  expect(m.cartao.left).toBeGreaterThanOrEqual(m.form.right);
  expect(Math.abs(m.cartao.top - m.form.top)).toBeLessThan(m.cartao.height);
  expect(Math.abs(m.margem - 8 * m.rem)).toBeLessThanOrEqual(1);
});
/* Perfil no celular (#47, nota 1 da UX): o mesmo bloco de 1 coluna do job. Os 7 campos a 100% com a mesma margem,
   um embaixo do outro, o cartão alinhado ao formulário e campos e Salvar dados com pelo menos 44 px */
test("perfil em 1 coluna, alinhado e com alvos de 44 px no celular", async ({ page }, testInfo) => {
  test.skip(page.viewportSize().width > 800, "só no celular");
  await page.goto("/profile");
  const m = await page.evaluate(() => {
    const caixa = (el) => { const r = el.getBoundingClientRect(); return { esquerda: r.left, largura: r.width, altura: r.height, topo: r.top, base: r.bottom }; };
    return {
      base: caixa(document.querySelector("form fieldset .separator")),
      campos: [...document.querySelectorAll("form input:not([type=hidden])")].map((el) => ({ ...caixa(el), rotulo: caixa(document.querySelector(`label[for="${el.id}"]`)) })),
      cartao: caixa(document.querySelector("aside.card")),
      botoes: [...document.querySelectorAll("aside .button")].map(caixa),
      rolagem: document.documentElement.scrollWidth - document.documentElement.clientWidth
    };
  });
  testInfo.annotations.push({ type: "medidas", description: JSON.stringify(m) });
  expect(m.campos).toHaveLength(7);
  for (const c of m.campos) {
    expect(Math.abs(c.esquerda - m.base.esquerda)).toBeLessThanOrEqual(1);
    expect(Math.abs(c.largura - m.base.largura)).toBeLessThanOrEqual(1);
    expect(c.altura).toBeGreaterThanOrEqual(44);
  }
  const espacos = m.campos.slice(1).map((c, i) => c.rotulo.topo - m.campos[i].base);
  for (const e of espacos) expect(e).toBeGreaterThanOrEqual(12);
  /* Ritmo igual no Planejamento (campos 3 a 7): dentro do par e entre pares, o mesmo espaço */
  const planejamento = espacos.slice(2);
  expect(Math.max(...planejamento) - Math.min(...planejamento)).toBeLessThanOrEqual(2);
  expect(Math.abs(m.cartao.esquerda - m.base.esquerda)).toBeLessThanOrEqual(1);
  expect(Math.abs(m.cartao.largura - m.base.largura)).toBeLessThanOrEqual(1);
  expect(m.botoes).toHaveLength(1);
  expect(m.botoes[0].altura).toBeGreaterThanOrEqual(44);
  expect(m.rolagem).toBeLessThanOrEqual(0);
});
test("perfil a 700 px com formulário e cartão em 32rem", async ({ page }) => {
  test.skip(page.viewportSize().width > 800, "só nos projetos de celular");
  await page.setViewportSize({ width: 700, height: 900 });
  await page.goto("/profile");
  const m = await page.evaluate(() => {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const largura = (s) => document.querySelector(s).getBoundingClientRect().width;
    return { limite: 32 * rem, campo: largura("#name"), cartao: largura("aside.card") };
  });
  expect(m.campo).toBeLessThanOrEqual(m.limite + 1);
  expect(Math.abs(m.cartao - m.campo)).toBeLessThanOrEqual(1);
});
/* No computador o perfil não muda: campos em pares lado a lado e o cartão à esquerda do formulário, com a margem de 8rem */
test("perfil no computador com os campos em pares e o cartão ao lado", async ({ page }) => {
  test.skip(page.viewportSize().width <= 800, "só no computador");
  await page.goto("/profile");
  const m = await page.evaluate(() => {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const r = (s) => document.querySelector(s).getBoundingClientRect();
    return { rem, nome: r("#name"), foto: r("#avatar"), form: r("main"), cartao: r("aside.card"), margem: parseFloat(getComputedStyle(document.querySelector("aside.card")).marginRight) };
  });
  expect(Math.abs(m.nome.top - m.foto.top)).toBeLessThanOrEqual(1);
  expect(m.foto.left).toBeGreaterThan(m.nome.right);
  expect(m.form.left).toBeGreaterThanOrEqual(m.cartao.right);
  expect(Math.abs(m.cartao.top - m.form.top)).toBeLessThan(m.cartao.height);
  expect(Math.abs(m.margem - 8 * m.rem)).toBeLessThanOrEqual(1);
});
/* Ordem do perfil (#47, R19 de UX/UI do #49): o cartão com Salvar dados vem depois dos 7 campos no HTML.
   No celular, fica embaixo do último campo; em todas as larguras, o Tab vai do último campo para Salvar dados */
test("perfil com Salvar dados depois dos campos, na tela do celular e no Tab", async ({ page }) => {
  await page.goto("/profile");
  const celular = page.viewportSize().width <= 800;
  const m = await page.evaluate(() => {
    const r = (el) => el.getBoundingClientRect();
    const campos = [...document.querySelectorAll("form input:not([type=hidden])")];
    return { ultimo: r(campos[campos.length - 1]).bottom, cartao: r(document.querySelector("aside.card")).top, salvar: r(document.querySelector("aside .button")).top };
  });
  if (celular) {
    expect(m.cartao).toBeGreaterThan(m.ultimo);
    expect(m.salvar).toBeGreaterThan(m.ultimo);
  }
  await page.locator("#billable-percent").focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Salvar dados" })).toBeFocused();
  /* No computador, o cartão à esquerda já a partir de 801 px, a 1ª largura sem o bloco do celular (R19 de QA do #50) */
  if (!celular) {
    for (const largura of [801, 1280]) {
      await page.setViewportSize({ width: largura, height: 900 });
      const lado = await page.evaluate(() => document.querySelector("main").getBoundingClientRect().left >= document.querySelector("aside.card").getBoundingClientRect().right);
      expect(lado).toBe(true);
    }
  }
});
/* Rótulos com quebra (#47, R19 de UX/UI do #49): até 1000 px a quebra não cria linha (a frase quebra pela largura);
   com os pares lado a lado, a partir de 1001 px, o rótulo segue em 2 linhas, que alinham os campos.
   A edição do job entra no laço, e as bordas 800 e 1000/1001 são medidas (R19 de QA do #51) */
for (const rota of ["/job", "/job/:id", "/profile"]) {
  test(`rótulos de ${rota} sem quebra forçada até 1000 px e em 2 linhas no computador`, async ({ page, baseURL }) => {
    let url = rota;
    if (rota === "/job/:id") {
      await criarJob(page, baseURL, "Job para medir os rótulos");
      await page.goto("/");
      url = await page.getByRole("link", { name: /Editar/ }).first().getAttribute("href");
    }
    const larguras = page.viewportSize().width <= 800 ? [page.viewportSize().width, 800] : [1000, 1001, page.viewportSize().width];
    for (const largura of larguras) {
      await page.setViewportSize({ width: largura, height: 900 });
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);
      const m = await page.evaluate(() => [...document.querySelectorAll("label")].filter((l) => l.querySelector(".quebra-larga")).map((l) => {
        const copia = l.cloneNode(true);
        copia.querySelectorAll("br").forEach((br) => br.replaceWith(" "));
        l.after(copia);
        const r = { altura: l.getBoundingClientRect().height, semQuebra: copia.getBoundingClientRect().height, linha: parseFloat(getComputedStyle(l).lineHeight) || parseFloat(getComputedStyle(l).fontSize) * 1.2 };
        copia.remove();
        return r;
      }));
      expect(m).toHaveLength(rota === "/profile" ? 5 : 2);
      for (const r of m) {
        if (largura <= 1000) expect(Math.abs(r.altura - r.semQuebra)).toBeLessThanOrEqual(1);
        else expect(r.altura).toBeGreaterThanOrEqual(r.linha * 1.8);
      }
    }
  });
}
/* De 801 a 1000 px (#47, opção A): o cartão ao lado do formulário, e cada campo na largura do formulário,
   um embaixo do outro e na mesma margem (antes, pares de 140 a 159 px e as horas do /job desalinhadas).
   Também na edição do job e com erro em todos os campos (R19 de QA do #52) */
for (const rota of ["/job", "/job/:id", "/profile"]) {
  for (const estado of ["normal", "com erro"]) {
    test(`${rota} ${estado} de 801 a 1000 px com os campos em 1 coluna e o cartão ao lado`, async ({ page, baseURL }, testInfo) => {
      test.skip(page.viewportSize().width <= 800, "só no computador");
      let url = rota;
      if (rota === "/job/:id") {
        await criarJob(page, baseURL, "Job para medir a faixa");
        await page.goto("/");
        url = await page.getByRole("link", { name: /Editar/ }).first().getAttribute("href");
      }
      for (const largura of [801, 900, 1000]) {
        await page.setViewportSize({ width: largura, height: 900 });
        await page.goto(url);
        if (estado === "com erro") {
          for (const campo of await page.locator("form input:not([type=hidden])").all()) await campo.fill("");
          await page.locator("aside .button.green").click();
          await expect(page.locator("form input[aria-invalid=true]").first()).toBeVisible();
        }
        const m = await page.evaluate(() => {
          const caixa = (el) => { const r = el.getBoundingClientRect(); return { esquerda: r.left, direita: r.right, largura: r.width, topo: r.top, base: r.bottom }; };
          return {
            base: caixa(document.querySelector("form fieldset .separator")),
            campos: [...document.querySelectorAll("form input:not([type=hidden])")].map((el) => ({ ...caixa(el), grupo: [...document.querySelectorAll("form fieldset")].indexOf(el.closest("fieldset")), rotulo: caixa(document.querySelector(`label[for="${el.id}"]`)) })),
            quebras: [...document.querySelectorAll("label")].filter((l) => l.querySelector(".quebra-larga")).map((l) => {
              const copia = l.cloneNode(true);
              copia.querySelectorAll("br").forEach((br) => br.replaceWith(" "));
              l.after(copia);
              const dif = l.getBoundingClientRect().height - copia.getBoundingClientRect().height;
              copia.remove();
              return dif;
            }),
            form: caixa(document.querySelector("main")),
            cartao: caixa(document.querySelector("aside.card")),
            rolagem: document.documentElement.scrollWidth - document.documentElement.clientWidth
          };
        });
        testInfo.annotations.push({ type: `medidas ${largura}`, description: JSON.stringify(m) });
        for (const c of m.campos) {
          expect(Math.abs(c.esquerda - m.base.esquerda)).toBeLessThanOrEqual(1);
          expect(Math.abs(c.largura - m.base.largura)).toBeLessThanOrEqual(1);
        }
        /* Um embaixo do outro, com o mesmo espaço entre todos os campos do mesmo fieldset (dentro do par e entre pares) */
        const espacos = [];
        for (let i = 1; i < m.campos.length; i += 1) {
          const e = m.campos[i].rotulo.topo - m.campos[i - 1].base;
          expect(e).toBeGreaterThanOrEqual(12);
          if (m.campos[i].grupo === m.campos[i - 1].grupo) espacos.push(e);
        }
        expect(Math.max(...espacos) - Math.min(...espacos)).toBeLessThanOrEqual(2);
        /* Sem pares, a quebra dos rótulos não cria linha */
        expect(m.quebras).toHaveLength(rota === "/profile" ? 5 : 2);
        for (const d of m.quebras) expect(Math.abs(d)).toBeLessThanOrEqual(1);
        const lado = rota === "/profile" ? m.form.esquerda >= m.cartao.direita : m.cartao.esquerda >= m.form.direita;
        expect(lado).toBe(true);
        expect(m.rolagem).toBeLessThanOrEqual(0);
      }
    });
  }
}
/* Fonte no celular (#47): campos com 16 px (menos que isso faz o iPhone dar zoom ao tocar) e rótulos com 14 px.
   A hierarquia não inverte (R19 de UX/UI do #48): o valor do projeto e o título com 16 px; ajudas, erros e botões com 14 */
for (const rota of ["/job", "/job/:id", "/profile"]) {
  test(`campos com 16 px e rótulos com 14 px no celular em ${rota}`, async ({ page, baseURL }) => {
    test.skip(page.viewportSize().width > 800, "só no celular");
    if (rota === "/job/:id") {
      await criarJob(page, baseURL, "Job para medir a fonte");
      await page.goto("/");
      await page.getByRole("link", { name: /Editar/ }).first().click();
    } else {
      await page.goto(rota);
    }
    const tamanhos = await page.evaluate(() => {
      const px = (s) => [...document.querySelectorAll(s)].map((el) => parseFloat(getComputedStyle(el).fontSize));
      return { campos: px("input:not([type=hidden])"), rotulos: px("label"), valor: px("aside.card p:not(.hours-month), dialog.modal p"), titulo: px(".page-header.inner h1"), apoio: px("p.hint, p.hours-month, p.field-error, .button"), horas: px("p.hours-month") };
    });
    expect(tamanhos.campos.length).toBeGreaterThan(0);
    expect(tamanhos.rotulos.length).toBeGreaterThan(0);
    expect(Math.min(...tamanhos.campos)).toBeGreaterThanOrEqual(16);
    expect(Math.min(...tamanhos.rotulos)).toBeGreaterThanOrEqual(14);
    for (const grupo of ["valor", "titulo", "apoio"]) expect(tamanhos[grupo].length).toBeGreaterThan(0);
    expect(Math.min(...tamanhos.valor, ...tamanhos.titulo)).toBeGreaterThanOrEqual(16);
    expect(Math.min(...tamanhos.apoio)).toBeGreaterThanOrEqual(14);
    /* A base de horas do perfil é uma ajuda: 14 px, abaixo do valor do cartão (16) */
    for (const h of tamanhos.horas) expect(h).toBe(14);
  });
}
/* As regras valem até o limite de 800 px, e não só nas larguras dos projetos (R19 de QA); com toque, o campo segue com 16 px acima disso */
test("fonte dos campos a 800 px e numa tela de toque de 900 px", async ({ page }) => {
  test.skip(page.viewportSize().width > 800, "só nos projetos de celular, que têm toque");
  for (const largura of [800, 900]) {
    await page.setViewportSize({ width: largura, height: 900 });
    await page.goto("/job");
    const t = await page.evaluate(() => ({ campo: parseFloat(getComputedStyle(document.querySelector("#name")).fontSize), rotulo: parseFloat(getComputedStyle(document.querySelector("label")).fontSize) }));
    expect(t.campo).toBeGreaterThanOrEqual(16);
    if (largura === 800) expect(t.rotulo).toBeGreaterThanOrEqual(14);
  }
});
/* Com mouse, acima de 800 px, o campo segue a escala (14 px a 900 px): a regra dos 16 px é só para toque (R19 de QA) */
test("campo com a fonte da escala a 900 px no computador", async ({ page }) => {
  test.skip(page.viewportSize().width <= 800, "só no computador, sem toque");
  await page.setViewportSize({ width: 900, height: 900 });
  await page.goto("/job");
  const campo = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector("#name")).fontSize));
  expect(campo).toBeLessThan(16);
});
/* Diálogo de exclusão no celular (R19 de UX/UI do #48): Cancelar e Excluir com 44 px e sem encostar um no outro */
test("botões do diálogo de exclusão com 44 px e separados no celular", async ({ page, baseURL }) => {
  test.skip(page.viewportSize().width > 800, "só no celular");
  await criarJob(page, baseURL, "Job para o diálogo");
  await page.goto("/");
  await page.getByRole("link", { name: /Editar/ }).first().click();
  await page.locator(".open-modal").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  const [a, b] = await page.locator("dialog.modal footer button").evaluateAll((els) => els.map((el) => { const r = el.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, height: r.height }; }));
  expect(a.height).toBeGreaterThanOrEqual(44);
  expect(b.height).toBeGreaterThanOrEqual(44);
  const lado = Math.max(b.left - a.right, a.left - b.right);
  const vertical = Math.max(b.top - a.bottom, a.top - b.bottom);
  expect(Math.max(lado, vertical)).toBeGreaterThanOrEqual(8);
});
/* Fim de axe.spec.js */
