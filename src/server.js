/* Ponto de entrada do JobsCalc */
const config = require("./config");
const { openDatabase } = require("./db/connection");
const { createRepositories } = require("./repositories");
const { createApp } = require("./app");

/* Em produção, sem usuário ou senha o painel ficaria aberto a qualquer pessoa com o link.
   Só com espaços conta como vazio: é um campo que ficou por preencher */
function missingAccess({ production, basicAuthUser, basicAuthPassword }) {
  if (!production) return [];
  return [!basicAuthUser.trim() && "APP_USER", !basicAuthPassword.trim() && "APP_PASSWORD"].filter(Boolean);
}

/* Abre o banco e sobe o servidor HTTP */
function main() {
  const missing = missingAccess(config);
  if (missing.length) {
    console.error(`Defina ${missing.join(" e ")} no ambiente: em produção, o JobsCalc não sobe sem senha.`);
    process.exitCode = 1;
    return;
  }
  const repos = createRepositories(openDatabase(config.databaseFile));
  const app = createApp({
    repos,
    auth: { user: config.basicAuthUser, password: config.basicAuthPassword },
    trustProxy: config.trustProxy,
  });
  app.listen(config.port, () => console.log(`JobsCalc em http://localhost:${config.port}`));
}

main();
/* Fim de server.js */
