# Histórico do README

## Estado e próximos passos, conferido em 09/12/2026

Trecho que saiu do README em 28/12/2026, sem mudança no texto, fora o nível do título e os caminhos dos links.

Projeto de estudo (N1): 9 de 10 critérios aplicáveis atendidos. **Finalizado**: o que falta (#11, o banco com a renda mensal no histórico) depende do responsável. Os alertas do Dependabot estão ligados desde 16/11/2026. A `master` está protegida, com os checks `raiz` e `interface` obrigatórios. O projeto não está publicado: `https://jobs-calc.onrender.com` deu 404 em 09/12/2026 (#12); rode localmente.

**Na `master`** (PR #35, `6015898`, 19/11/2026, e PR #40, `ae32f00`, 07/12/2026, com o README e o MVP.md no estado real, #37; [run 44527109382](https://github.com/douglasabnovato/jobs-calc/actions/runs/44527109382) verde)
- 18/11 (PR #34): teste no navegador da tela de edição do job (#27); Express 5 (#28); EJS 7 e `better-sqlite3` 13 (#29).
- 16/11 (PR #24): POST sem `Origin` e sem `Referer` recebe 403 (#21); fundo inerte com a confirmação de exclusão aberta (#19); testes também no Node 24 (#15).
- 07/11 (PR #18): os formulários voltaram a salvar no navegador; percentual de horas cobradas do cliente (#13); testes de interface com Playwright e axe no CI (#14).
- 06/11 (PRs #16 e #17): horas por mês no perfil, foco visível em duas cores, teste da página 500, CI nos PRs para `developer/**`.

**O que queremos fazer**
- **Na `developer/sprint-2026-12-10`, ainda fora da `master`** (até o PR #53, 08/12/2026): axe e largura no celular, a 412 e a 320 px ([#36](https://github.com/douglasabnovato/jobs-calc/issues/36), [#42](https://github.com/douglasabnovato/jobs-calc/issues/42)); `<dialog>` nativo na confirmação de exclusão ([#30](https://github.com/douglasabnovato/jobs-calc/issues/30)); `/job`, `/job/:id` e `/profile` a 320 px e de 801 a 1000 px ([#44](https://github.com/douglasabnovato/jobs-calc/issues/44), [#47](https://github.com/douglasabnovato/jobs-calc/issues/47)). As issues fecham quando chegarem à `master`.
- **Com o responsável** (`depende-do-responsavel`):
  - [#11](https://github.com/douglasabnovato/jobs-calc/issues/11): decidir o histórico com o banco da renda mensal.
  - [#12](https://github.com/douglasabnovato/jobs-calc/issues/12): decidir a publicação no Render (404 em 09/12/2026).
  - [#10](https://github.com/douglasabnovato/jobs-calc/issues/10), [#20](https://github.com/douglasabnovato/jobs-calc/issues/20), [#25](https://github.com/douglasabnovato/jobs-calc/issues/25) e [#26](https://github.com/douglasabnovato/jobs-calc/issues/26): foram fechadas em 07/12/2026 (a `master` protegida, os ciclos de 07/11 e 16/11 na `master` e os alertas ligados).
