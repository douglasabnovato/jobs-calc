# MVP — jobs-calc

> Criado em 02/11/2026. Revisto em 28/12/2026: o critério 8 cita o run da `master` com os testes de celular (#36); nenhuma situação muda. Antes, em 07/12/2026: as evidências dos critérios 3, 6, 8 e 11 passam a citar o run da `master` ([44527109382](https://github.com/douglasabnovato/jobs-calc/actions/runs/44527109382), 19/11/2026, depois do merge do PR #35), e não o do PR; nenhuma situação muda (#37). Antes, em 18/11/2026 (ciclo de 18/11/2026: teste da tela de edição, Express 5, EJS 7 e `better-sqlite3` 13). **Nível: Estudo (N1).** Os critérios 5 e 7 não se aplicam ao N1 e saem da conta. Testes de unidade no Windows com Node 22.23.4; no CI com Node 22 e Node 24 no `ubuntu-latest` (o e2e deste ciclo rodou só no CI). Não houve teste com pessoas nem em aparelho real.

**Resumo:** 9 de 10 aplicáveis atendidos
**Finalizado:** sim

O critério que falta depende do responsável e tem issue com o rótulo `depende-do-responsavel`: 9 (#11, o banco com a renda mensal no histórico do Git). Os alertas do Dependabot foram ligados em 16/11/2026 e não seguram mais o critério.

**Correção de honestidade (16/11/2026).** A tabela de 07/11 dizia "axe nos modos claro e escuro". O CSS não tem `prefers-color-scheme` nem outro tema escuro: o projeto "escuro" do Playwright repetia a tela clara. O app não tem tema escuro próprio; o projeto saiu e a contagem de testes de interface caiu de 16 para 8, sem perder cobertura.

## Critérios (18/11/2026)

| # | Critério | Como verificar | Situação | Evidência e data |
|---|---|---|---|---|
| 1 | Problema e público claros | Dá para explicar em uma frase | Atende: freelancers calculam o valor de um job a partir do próprio perfil. | README, 16/11/2026 |
| 2 | Hipótese a validar | Existe uma aposta escrita, com meta | Atende: seção "Hipótese", com meta e "saberemos quando"; sem validação com pessoas. | Este arquivo, 16/11/2026 |
| 3 | Fluxo principal completo | Uma pessoa conclui sem ajuda | Atende: no Chromium (Playwright 1.65), o teste salva o perfil (R$ 5.200, 5 h, 5 dias, 4 semanas) e vê "R$ 52,00" e "100 horas"; cria um job de 2 h/dia e 10 h e vê "5 dias para a entrega" e "R$ 520,00"; exclui o job só com teclado (Enter, Tab, Enter) e vê "Job excluído."; Esc fecha a confirmação e devolve o foco. Na tela de edição (#27), abre o job pelo botão "Editar", muda de 10 h para 20 h e vê "Alterações salvas." e "R$ 1.040,00"; exclui pela própria tela só com teclado. Os formulários são enviados pelo navegador, com `Origin`. | `npm run test:e2e`: 77 passam e 28 são pulados por largura no job `interface` do [run 48107025190](https://github.com/douglasabnovato/jobs-calc/actions/runs/48107025190) da sprint (`5571805`, 08/12/2026); na `master`, 11 de 11 no job `interface` do [run 44527109382](https://github.com/douglasabnovato/jobs-calc/actions/runs/44527109382) (push na `master` do merge do PR #35, commit `6015898`), 19/11/2026 |
| 4 | Escopo enxuto | O que não entra está registrado | Atende: seção "Fora do MVP". | 16/11/2026 |
| 5 | Medição de uso | A métrica principal é coletada | Não se aplica (N1). | Decisão 2 do processo |
| 6 | Falhas tratadas | Erro, vazio e carregamento têm resposta clara | Atende: 404, 422 com erro por campo, 500, POST de outra origem e POST sem `Origin` nem `Referer` (403) com teste; percentual fora de 10 a 100 dá erro no campo; painel vazio mostra "Nenhum job cadastrado"; no navegador, job vazio mostra "Revise os campos destacados"; POST sem corpo dá 422, não 500 (Express 5). | `npm test`: 18 de 18 nos jobs `raiz` (Node 22) e `node24` do run 44527109382 (`master`, `6015898`), 19/11/2026 |
| 7 | Desempenho aceitável | LCP de até 2,5 s no celular | Não se aplica (N1). | Decisão 2 do processo |
| 8 | Acessibilidade básica | axe e teclado | Atende: axe (todas as regras) sem violações em `/` com card, `/job`, `/job/:id` (com e sem a confirmação aberta, #27), `/profile`, 404 e na página com a confirmação de exclusão aberta e o fundo inerte (o axe trata o conteúdo `inert` como oculto), em largura de desktop e de celular (projeto `celular`, Pixel 7, 412 px, desde 07/12/2026, #36, e projeto `celular-320`, o mesmo aparelho a 320 px, a largura do reflow da WCAG 1.4.10, #42); em cada uma dessas telas, `tests/e2e/largura.js` exige a página sem rolagem lateral (`scrollWidth` ≤ `clientWidth`), nada passando da borda, nenhuma caixa com `overflow` hidden ou clip cortando o conteúdo (fora reticências, imagens e campos de formulário, cujo texto longo rola dentro do campo) e `tabindex="0"` em caixa que role por dentro; a confirmação é um `<dialog>` nativo (na `master` desde 10/12/2026) aberto com `showModal()` (#30, antes o `inert` à mão do #19), e `tests/e2e/dialogo.js` confere que ela é `:modal` e fica no centro, que o clique no cabeçalho cai no fundo dela, que o Tab não leva o foco ao fundo e que o cabeçalho volta a receber o clique ao fechar; exclusão só com teclado e Esc devolve o foco. O app não tem tema escuro próprio: o axe roda só no tema claro, que é o único. | `tests/e2e/axe.spec.js`, `tests/e2e/edicao.spec.js` e `tests/e2e/fluxo.spec.js`, job `interface` do run 44527109382 (`master`, `6015898`), 19/11/2026. Celular (#36): `tests/e2e/largura.js` conferido em 07/12/2026 numa página estática a 412 px: passa sem nada largo e com caixa rolável com `tabindex`, e falha com um elemento de 600 px, com `html{overflow-x:clip}`, com texto cortado numa caixa `overflow:hidden` e com caixa rolável sem `tabindex`. 320 px (#42), conferido em 07/12/2026 com o app em memória: o botão "Adicionar novo job" ia até 345 px; com `flex-wrap: wrap` no `#summary`, desce para a linha de baixo e a página fica em 320. Sem o `flex-wrap`, o projeto `celular-320` falha em `/`. `/job` e `/job/:id` no celular (#44), conferidos em 08/12/2026 com o app em memória: a 320 px os campos tinham 144 px, o 2º com outra margem, e o cartão do valor ia a 219 px, deslocado 80 px; agora 1 coluna, campos e cartão a 288 px na mesma margem, e campos, Salvar e Excluir com 44 px (teste em `axe.spec.js`; falha em 7 mutações do `job.css`). `/profile` no celular (#47), conferido em 08/12/2026 com o app em memória: a 320 px o cartão ia a 219 px, os campos tinham 144 px e 37 de altura, e o 2º de cada par ficava 15 px recuado; agora 1 coluna com os 7 campos e o cartão a 288 px na mesma margem, o mesmo espaço entre todos os campos do Planejamento, campos e Salvar dados com 44 px, e 32rem a 700 px; no computador, nada muda (teste em `axe.spec.js`; falha em 9 de 11 mutações do `profile.css`, e as 2 que passam não mudam a tela). Ordem do `/profile` (#47, R19 de UX/UI do #49), conferida em 08/12/2026: o cartão com "Salvar dados" vinha antes dos 7 campos no HTML (a 320 px, o botão ficava em 338 px e os campos iam de 527 a 1349), e o Tab chegava nele primeiro; agora o `<aside>` vem depois do `<main>`, com `order: -1` só acima de 800 px: no celular, campos → valor → Salvar; no computador, o desenho não muda e o Tab vai do último campo para Salvar (teste em `axe.spec.js`; falha nas 3 mutações de ordem). Rótulos em 2 linhas (#47, R19 de UX/UI do #49), conferidos em 08/12/2026: os 9 `<br/>` de `profile.ejs`, `job.ejs` e `job-edit.ejs` viram `<br class="quebra-larga">`, escondido até 800 px; no celular a frase quebra pela largura ("Quanto eu quero ganhar por mês?" passa de 36 para 18 px de altura a 320 px), e a 801, 1000 e 1280 px rótulos, campos e cartão ficam iguais ao pixel (teste em `axe.spec.js`; falha nas 5 mutações). De 801 a 1000 px (#47, opção A do Líder), conferido em 08/12/2026: os pares tinham 140 a 159 px a 801 px, e o rótulo de 3 linhas desalinhava as horas do `/job` em 18 px; agora o cartão segue ao lado e cada campo ocupa o formulário, um embaixo do outro (o nome do job com 319 px a 801, 408 a 900 e 469 a 1000), sem a quebra dos rótulos; a 1001 px volta o desenho de pares, igual ao pixel. O degrau de 599 para 600 px (539 → 384, o limite de 32rem do #46) fica aceito, por decisão do Líder (teste em `axe.spec.js`; falha nas 8 mutações). Na `master`: [run 51954854877](https://github.com/douglasabnovato/jobs-calc/actions/runs/51954854877), 26/12/2026, job `interface` com 89 passed e 28 pulados por largura |
| 9 | Segurança e conformidade | Riscos decididos | Parcial: o banco com a renda mensal saiu do Git em 02/11, mas segue no histórico; decidir é do responsável (#11). O resto atende: `gh api "repos/douglasabnovato/jobs-calc/dependabot/alerts?state=open&per_page=100"` com 0 alertas abertos e nenhum no histórico (09/12/2026; alertas ligados pelo responsável em 16/11); `npm audit --omit=dev` com 0 vulnerabilidades com Express 5, EJS 7 e `better-sqlite3` 13 (18/11/2026); nenhum segredo no código. | #11; comandos e horas ao lado |
| 10 | Entrega confiável | CI verde antes de entrar na principal | Atende: ruleset `principal-protegida` ativo na `master`, com PR obrigatório, bloqueio de force push e exclusão e os checks `raiz` e `interface` obrigatórios; o workflow `CI` roda em PR e push para `master` e `developer/**`. | `gh api repos/douglasabnovato/jobs-calc/rulesets/26932542`, 16/11/2026 e 09/12/2026: `required_status_checks` com `interface` e `raiz` |
| 11 | Testes dos fluxos críticos | Testes automatizados no CI | Atende: 18 testes de unidade (Node 22 e 24) e, na `developer/sprint-2026-12-10`, 35 de interface em 3 projetos (105 execuções: 77 passam e 28 são pulados de propósito, os só de celular no computador e os só de computador no celular); na `master`, 11 de interface. | Run 44527109382: `# skipped 0` no `raiz`, `skipped 0` no `node24`, `11 passed` no `interface` (`master`, `6015898`), 19/11/2026. Na sprint, [run 48107025190](https://github.com/douglasabnovato/jobs-calc/actions/runs/48107025190) (`5571805`, 08/12/2026, 13h33 de Brasília): `skipped 0` no `raiz` e no `node24`, `77 passed` e `28 skipped` no `interface`; conferido em 09/12/2026 |
| 12 | Documentação honesta | O README ensina a rodar | Atende: comandos conferidos com o `package.json` (`dev`, `test`, `test:e2e`) em 07/12/2026; links externos do README com 200; sem link publicado, porque `https://jobs-calc.onrender.com` deu 404 em 09/12/2026 (antes, em 16/11 e 07/12/2026); correção do tema escuro acima. | README, 07/12/2026 (#37) |

## Hipótese

Acreditamos que, partindo do próprio perfil, quem trabalha como freelancer calcula o valor de um job em menos de 1 minuto, entendendo de onde vem o valor da hora e a parte do tempo cobrada do cliente (#13). Saberemos quando o teste no navegador fizer o percurso perfil → job → painel sem ajuda, com o valor certo na tela, e o CI ficar verde. Meta de estudo (N1): praticar Node, Express e SQLite com testes no navegador.

## Fora do MVP

Faturamento, contas de clientes, impostos e despesas no cálculo, tema escuro.

## Neste ciclo (18/11/2026)

Teste no navegador da tela de edição, com axe (#27); Express 4 → 5, com `req.body` vazio tratado no POST sem corpo (#28); EJS 3 → 7 e `better-sqlite3` 12 → 13 (#29). PR #34.

## Histórico

- 28/12/2026: critério 8 com o run da `master` que já tem os projetos de celular e o `<dialog>` (51954854877, 26/12/2026: 23 testes de unidade; 89 de interface passam e 28 são pulados por largura; #36). Resumo igual: 9 de 10.
- 26/12/2026 (na `master` desde 26/12/2026, PR #58): em produção, usuário ou senha só com espaços conta como vazio, e o servidor não sobe. 1 teste novo em `tests/server.test.js`. Nenhum critério muda.
- 09/12/2026: critérios 3 e 11 com o [run 48107025190](https://github.com/douglasabnovato/jobs-calc/actions/runs/48107025190) da sprint (18 de unidade; 77 de interface passam e 28 são pulados por largura); 0 alertas, ruleset e 404 conferidos; o `<dialog>` do critério 8 está na sprint, fora da `master`. Resumo igual: 9 de 10.
- 08/12/2026: critério 8 ganha a faixa de 801 a 1000 px (#47), sem mudar a situação.
- 08/12/2026: critério 8 ganha os rótulos sem quebra forçada no celular (#47), sem mudar a situação.
- 08/12/2026: critério 8 ganha a ordem do `/profile` (Salvar dados depois dos campos, #47), sem mudar a situação.
- 08/12/2026: critério 8 ganha `/profile` a 320 px (#47), sem mudar a situação.
- 08/12/2026: critério 8 ganha `/job` e `/job/:id` a 320 px (#44), sem mudar a situação.
- 07/12/2026: as evidências dos critérios 3, 6, 8 e 11 trocam o run do PR pelo da `master` (44527109382, 19/11/2026: `raiz`, `interface` e `node24` verdes; 18 testes de unidade e 11 de interface, nenhum pulado). Resumo igual: 9 de 10 (#37).
- 18/11/2026: critérios 3, 6, 8 e 11 com a evidência do run 44411792795 (18 testes de unidade e 11 de interface; antes 17 e 8, run 43805159349). Resumo sem mudança (9 de 10). Ciclo anterior (16/11): POST sem `Origin` e sem `Referer` com 403 (#21), fundo inerte (#19), `better-sqlite3` 12 e Node 24 (#15); detalhes em [PLANO-DE-ACAO.md](PLANO-DE-ACAO.md), seção "Ciclo de 16/11/2026".

- 16/11/2026, 12h10: critério 9 segue "Parcial" só pelo banco no histórico (#11). A parte dos alertas trocou: antes a API respondia 403 (alertas desligados); agora há 0 alertas abertos. Resumo sem mudança (9 de 10).

### 09/11/2026 (ciclo de 07/11/2026; critério 10 revisto em 10/11/2026)

Resumo da época: 9 de 10 aplicáveis atendidos, Finalizado: sim. A linha do critério 8 dizia "modos claro e escuro", o que não valia: o app não tem tema escuro (correção acima).

| # | Critério | Situação (07/11/2026) |
|---|---|---|
| 3 | Fluxo principal completo | Atende: Playwright no CI do PR #18 (run 42627537409), 16 de 16. |
| 6 | Falhas tratadas | Atende: 15 testes de unidade. |
| 8 | Acessibilidade básica | Atende: axe sem violações; diálogo com h2; animações com `prefers-reduced-motion`. |
| 9 | Segurança e conformidade | Parcial: #11. |
| 10 | Entrega confiável | Atende desde 10/11: ruleset na `master` (#10). |
| 11 | Testes dos fluxos críticos | Atende: 15 de unidade e 16 de interface. |

Os demais critérios estavam como na tabela atual. Correção de 09/11/2026: a tabela de 06/11 dizia que as telas funcionavam no navegador, mas todo POST pelo Chrome dava 403 por `Origin: null`; corrigido com `Referrer-Policy: same-origin` (commit `ecc9500`).

### 06/11/2026 (ciclo de 03/11/2026)

> Criado em 02/11/2026. Revisto em 06/11/2026 (ciclo de 03/11). **Nível: Estudo (N1).** Meta: N1. Testado no Windows com Node 24 (com `better-sqlite3` 12 instalado só no clone de teste, ver #15) e no CI com Node 22. Não houve teste com pessoas nem em aparelho real.

### Tabela de 06/11/2026: 7 de 10 aplicáveis atendidos

Régua N1: os critérios 5 e 7 são "Não se aplica (N1)" e saem do denominador. Antes deste ciclo, pela mesma régua: 5 de 10 (o critério 10 passava por "Atende" sem a principal protegida).

| # | Critério | Como verificar | Situação (06/11/2026) |
|---|---|---|---|
| 1 | Problema e público claros | Dá para explicar em uma frase | Atende: freelancers calculam o valor de um job a partir do próprio perfil. |
| 2 | Hipótese a validar | Existe uma aposta escrita, com meta | Atende: seção 2; ainda sem validação com pessoas. |
| 3 | Fluxo principal completo | Uma pessoa conclui sem ajuda | Parcial: telas no navegador com SQLite local; o cadastro só tem teste com `supertest`. Teste no navegador: #14. |
| 4 | Escopo enxuto | O que não entra está registrado | Atende: seção 3. |
| 5 | Medição de uso | A métrica principal é coletada | Não se aplica (N1). |
| 6 | Falhas tratadas | Erro, vazio e carregamento têm resposta clara | Atende: 404 (rota e job inexistentes), 422 com erro por campo e 500 (banco que falha) têm teste automático (`tests/app.test.js`, 13 testes). |
| 7 | Desempenho aceitável | LCP de até 2,5 s no celular | Não se aplica (N1). |
| 8 | Acessibilidade básica | axe e teclado | Atende: axe sem violações em 02/11; o foco agora tem duas cores (anel azul e halo branco) e aparece no cabeçalho escuro, conferido no navegador em 06/11. Sem rolagem em 375 px. |
| 9 | Segurança e conformidade | Riscos decididos | Parcial: `npm audit` sem alertas em 06/11 (antes, 4 moderados). O banco com a renda mensal saiu do Git em 02/11, mas segue no histórico; decidir é do responsável (#11). |
| 10 | Entrega confiável | CI verde antes de entrar na principal | Parcial: CI verde nos PRs, agora também para `developer/**`; a `master` segue sem proteção (#10). |
| 11 | Testes dos fluxos críticos | Testes automatizados no CI | Atende: 13 testes no CI. |
| 12 | Documentação honesta | O README ensina a rodar | Atende: comandos conferidos com o `package.json`; aviso de estudo; link publicado fora do README porque deu 404 (#12). |

Finalizado: não. Falta o critério 3 (#14), que o código resolve. Os critérios 9 (#11) e 10 (#10) dependem do responsável.

#### Hipótese (proposta)

Praticar Node e SQLite: calcular o valor de um job em menos de 1 minuto, entendendo de onde vem o valor da hora.

#### Fora do MVP

Faturamento, contas de clientes, impostos e despesas no cálculo.

#### Ciclo de 03/11/2026 (06/11/2026)

Horas de trabalho por mês no perfil, foco visível em duas cores, teste da página 500, CI nos PRs para `developer/**` e remoção do código legado. Detalhes em [PLANO-DE-ACAO.md](PLANO-DE-ACAO.md).
