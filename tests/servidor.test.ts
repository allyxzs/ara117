import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor, PORTA_PADRAO } from "../src/servidor.ts";

let servidor: Server;
let base = "";

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address() as { port: number };
  base = `http://127.0.0.1:${endereco.port}`;
});

after(() => servidor.close());

test("porta padrão é 1170", () => assert.equal(PORTA_PADRAO, 1170));

test("GET /api/health", async () => {
  const r = await fetch(`${base}/api/health`);
  const d = await r.json() as Record<string, unknown>;
  assert.equal(d.ok, true);
  assert.equal(d.agente, "ara117");
  assert.equal(d.porta, 1170);
});

test("GET /api/demo e /api/catalogo", async () => {
  const demo = await (await fetch(`${base}/api/demo`)).json() as
    { ok: boolean; demo: { analise: { exposicao: number } } };
  assert.equal(demo.demo.analise.exposicao, 55);
  const cat = await (await fetch(`${base}/api/catalogo`)).json() as
    { permissoes: unknown[] };
  assert.ok(cat.permissoes.length >= 12);
});

test("POST /api/analisar muda a exposição", async () => {
  const r = await fetch(`${base}/api/analisar`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ativas: ["notificacoes"] }),
  });
  const d = await r.json() as { ok: boolean; analise: { exposicao: number } };
  assert.equal(d.ok, true);
  assert.ok(d.analise.exposicao < 10);
});

test("POST inválido retorna 400 e rota desconhecida 404", async () => {
  const r = await fetch(`${base}/api/analisar`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ativas: ["telepatia"] }),
  });
  assert.equal(r.status, 400);
  assert.equal((await fetch(`${base}/nada`)).status, 404);
});

test("página inicial tem o anel e os interruptores", async () => {
  const html = await (await fetch(`${base}/`)).text();
  assert.match(html, /Privacidade/);
  assert.match(html, /55%/);
  assert.match(html, /type="checkbox"/);
  assert.match(html, /127\.0\.0\.1:1170/);
});
