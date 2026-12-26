/* Subida em produção: sem usuário e senha o servidor não abre (o painel mostra a renda da pessoa) */
const test = require("node:test");
const assert = require("node:assert/strict");
const os = require("node:os");
const path = require("node:path");
const fs = require("node:fs");
const { spawn } = require("node:child_process");

const SERVER = path.join(__dirname, "..", "src", "server.js");

/* Sobe o servidor de verdade e devolve o código de saída ou "no ar", com o que ele escreveu */
function start(env) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "jobscalc-"));
  const clean = { ...process.env, APP_USER: "", APP_PASSWORD: "", PORT: "10119", DATABASE_FILE: path.join(dir, "t.sqlite"), ...env };
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [SERVER], { env: clean });
    let output = "";
    let up = false;
    child.stderr.on("data", (d) => (output += d));
    child.stdout.on("data", (d) => {
      output += d;
      if (!up && output.includes("JobsCalc em")) {
        up = true;
        child.kill();
      }
    });
    child.on("close", (code) => {
      fs.rmSync(dir, { recursive: true, force: true });
      resolve({ result: up ? "no ar" : code, output });
    });
  });
}

test("em produção, sem usuário e senha, não sobe e diz o que falta", async () => {
  const { result, output } = await start({ NODE_ENV: "production" });
  assert.equal(result, 1);
  assert.match(output, /APP_USER e APP_PASSWORD/);
});

test("em produção, só com o usuário, não sobe", async () => {
  const { result, output } = await start({ NODE_ENV: "production", APP_USER: "teste" });
  assert.equal(result, 1);
  assert.match(output, /Defina APP_PASSWORD/);
});

test("em produção, usuário ou senha só com espaços conta como vazio", async () => {
  const password = await start({ NODE_ENV: "production", APP_USER: "teste", APP_PASSWORD: "   " });
  assert.equal(password.result, 1);
  assert.match(password.output, /Defina APP_PASSWORD no/);
  const user = await start({ NODE_ENV: "production", APP_USER: " ", APP_PASSWORD: "teste-local" });
  assert.equal(user.result, 1);
  assert.match(user.output, /Defina APP_USER no/);
});

test("em produção, com os dois, sobe", async () => {
  const { result } = await start({ NODE_ENV: "production", APP_USER: "teste", APP_PASSWORD: "teste-local" });
  assert.equal(result, "no ar");
});

test("fora de produção, sobe sem senha", async () => {
  const { result } = await start({ NODE_ENV: "development" });
  assert.equal(result, "no ar");
});
/* Fim de server.test.js */
