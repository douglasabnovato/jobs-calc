> **Projeto de estudo.** Estado conferido em 31/10/2026: os endereços que seguem fora do ar foram retirados deste README. Detalhes em [docs/AVALIACAO.md](docs/AVALIACAO.md) e próximos passos em [docs/PLANO-ESTRATEGICO.md](docs/PLANO-ESTRATEGICO.md).

<h1 align="center">
  <img alt="JobsCalc" src="./.github/jobscalc.png" width="220" />
</h1>

<p align="center">Calculadora de freelas: valor da hora, orçamento e prazo de cada job.</p>

<p align="center"><img alt="Painel do JobsCalc no computador, a 1366 px: aviso de 3 horas extras na agenda, resumo com 2 projetos, 2 em andamento e 0 encerrados, o botão Adicionar novo job e dois jobs de exemplo com prazo, valor e situação" src="./.github/painel-1366.jpg" width="640" />
<img alt="Painel do JobsCalc no celular, a 375 px: logo e perfil na primeira linha, o aviso da agenda na de baixo, o resumo, o botão Adicionar novo job e dois jobs de exemplo com os botões de editar e excluir" src="./.github/painel-375.jpg" width="200" /></p>

<p align="center"><em>Capturas de 26/12/2026, da versão deste README rodando no computador, com os jobs de exemplo.</em></p>

## 🧠 O que aprendi

> Proposta de 01/11/2026, escrita a partir do código e das dependências. Ajuste com a sua experiência.

- Modelar um cálculo de negócio (valor de projetos) no servidor com Express e EJS.
- Guardar dados em SQLite com `better-sqlite3`.
- Proteger cabeçalhos com Helmet.
- Testar a aplicação com `node --test`.

## Estado e próximos passos (19/11/2026, conferido em 09/12/2026)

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

**Onde está a documentação**
- [docs/MVP.md](docs/MVP.md): critérios e estado.
- [docs/PLANO-DE-ACAO.md](docs/PLANO-DE-ACAO.md): seção "Ciclo de 16/11/2026", com pesquisa, backlog e engenharia.
- [docs/DEPLOY.md](docs/DEPLOY.md): passo a passo da publicação no Render.

## Problema e proposta

Quem trabalha como freelancer costuma cobrar "no chute". O JobsCalc parte da renda mensal desejada, dos dias e horas de trabalho e das férias para calcular o **valor da hora**, e usa esse valor para orçar cada job e mostrar quantas horas livres sobram no dia.

- **Público:** freelancers de desenvolvimento e design.
- **Métrica de sucesso:** jobs orçados por mês (`GET /health` mostra o total).

## Funcionalidades

- Perfil com renda mensal, horas/dia, dias/semana, semanas de férias e percentual do tempo cobrado do cliente → valor da hora, com as horas por mês usadas no cálculo.
- Jobs com orçamento (R$) e prazo (dias) calculados; status em andamento/encerrado.
- Painel com contagens e horas livres no dia.
- Números com vírgula (`2,5`, `1.234,56`), erros por campo e confirmação acessível ao excluir.
- Proteção opcional por usuário/senha (`APP_USER`/`APP_PASSWORD`).
- Todo POST precisa vir do próprio site: sem `Origin` e sem `Referer`, ou com origem de outro endereço, a resposta é 403.

## Stack

Node 22 ou 24 · Express 5 · EJS · SQLite (better-sqlite3) · helmet · node:test + supertest · Playwright + axe-core.

## Como rodar

```sh
npm ci                  # no Windows: npm ci --ignore-scripts
cp .env.example .env    # opcional
npm run dev             # http://localhost:3000
npm test                # 18 testes de unidade
npx playwright install chromium   # uma vez
npm run test:e2e        # 35 testes no navegador, em 3 larguras (fluxo, edição, axe e largura)
```

**Por que `--ignore-scripts` no Windows:** um [defeito do npm](https://github.com/npm/cli/issues/9837) manda compilar o `better-sqlite3` 13, e isso falha sem Python; o pacote já traz o arquivo pronto, e nenhuma outra dependência tem script de instalação.

Para reaproveitar dados de uma cópia local antiga do banco, que não está mais no Git, rode uma vez com `DATABASE_FILE=./dbjobscalc.sqlite`: a migration converte os valores para centavos e mantém os jobs.

## Publicação

- **Publicação:** Fora do ar desde a conferência de 31/10/2026, com 404 também em 16/11/2026 e em 09/12/2026 (#12); para ver o projeto, rode localmente (seção "Como rodar"). O `render.yaml` continua no repositório.
- GitHub Pages não serve aqui: o projeto tem servidor Express e banco SQLite, e o Pages só publica arquivos estáticos.
- **`APP_USER` e `APP_PASSWORD` são obrigatórios em produção**: sem os dois, o servidor não sobe (o painel mostra a sua renda e deixa editar os jobs). O Render pede os dois ao criar o serviço.
- O SQLite de produção fica em `/tmp/jobs-calc.sqlite`: perfil e jobs **somem a cada reinício ou deploy**.
- Passo a passo completo: [docs/DEPLOY.md](docs/DEPLOY.md).

## Documentação

[docs/ANALISE.md](docs/ANALISE.md) · [docs/ARQUITETURA.md](docs/ARQUITETURA.md) · [docs/PLANO-DE-ACAO.md](docs/PLANO-DE-ACAO.md) · [docs/DEPLOY.md](docs/DEPLOY.md)

## Licença

MIT — veja [.github/LICENSE.md](.github/LICENSE.md). Projeto da NLW (Rocketseat), evoluído por [@douglasabnovato](https://github.com/douglasabnovato).
