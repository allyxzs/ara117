import { test } from "node:test";
import assert from "node:assert/strict";
import {
  analisar, simularRevogacao, nivelDe, CATALOGO, PESO_TOTAL, ErroPrivacidade,
} from "../src/privacidade.ts";

test("catálogo tem ids únicos e pesos de 1 a 10", () => {
  const ids = CATALOGO.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const p of CATALOGO) assert.ok(p.peso >= 1 && p.peso <= 10);
  assert.equal(PESO_TOTAL, CATALOGO.reduce((s, p) => s + p.peso, 0));
});

test("nenhuma permissão ativa = exposição zero", () => {
  const a = analisar([]);
  assert.equal(a.exposicao, 0);
  assert.equal(a.nivel, "baixo");
  assert.equal(a.recomendacoes.length, 0);
});

test("todas ativas = 100% e nível crítico", () => {
  const a = analisar(CATALOGO.map((p) => p.id));
  assert.equal(a.exposicao, 100);
  assert.equal(a.nivel, "crítico");
});

test("exposição é ponderada pelo peso", () => {
  const leve = analisar(["notificacoes"]).exposicao;
  const pesada = analisar(["localizacao-precisa"]).exposicao;
  assert.ok(pesada > leve);
  assert.equal(pesada, Math.round((100 * 10) / PESO_TOTAL));
});

test("duplicatas não contam duas vezes", () => {
  assert.equal(analisar(["camera", "camera"]).exposicao, analisar(["camera"]).exposicao);
});

test("permissão desconhecida é erro claro", () => {
  assert.throws(() => analisar(["telepatia"]), ErroPrivacidade);
  assert.throws(() => analisar("camera"), ErroPrivacidade);
});

test("recomendações só sensíveis, da mais pesada para a leve", () => {
  const a = analisar(["notificacoes", "camera", "localizacao-precisa"]);
  assert.deepEqual(a.recomendacoes.map((r) => r.id),
    ["localizacao-precisa", "camera"]);
});

test("por categoria soma certo", () => {
  const a = analisar(["localizacao-precisa"]);
  const onde = a.porCategoria.find((c) => c.categoria === "Onde você está");
  assert.equal(onde?.ativas, 1);
  assert.equal(onde?.exposicao, Math.round((100 * 10) / 15));
});

test("simular revogação mostra a queda", () => {
  const r = simularRevogacao(["camera", "contatos"], ["contatos"]);
  assert.ok(r.depois < r.antes);
  assert.equal(r.queda, r.antes - r.depois);
});

test("níveis por faixa", () => {
  assert.equal(nivelDe(0), "baixo");
  assert.equal(nivelDe(30), "moderado");
  assert.equal(nivelDe(60), "alto");
  assert.equal(nivelDe(90), "crítico");
});
