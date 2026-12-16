import { test } from "node:test";
import assert from "node:assert/strict";
import { executarDemo, relatorioDemo } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";
import { executar } from "../src/main.ts";

test("demo é determinística", () => {
  assert.deepEqual(executarDemo(), executarDemo());
  assert.equal(relatorioDemo(executarDemo()), relatorioDemo(executarDemo()));
});

test("demo: app fictício com exposição alta e cenário mínimo menor", () => {
  const d = executarDemo();
  assert.equal(d.analise.exposicao, 55);
  assert.equal(d.analise.nivel, "alto");
  assert.ok(d.cenarioMinimo.exposicao < d.analise.exposicao);
  assert.ok(d.revogandoSensivel.queda > 0);
});

test("relatório da demo traz números e ressalva", () => {
  const texto = relatorioDemo(executarDemo());
  assert.match(texto, /55%/);
  assert.match(texto, /Estimativa educacional/);
});

test("grafico é SVG determinístico com as categorias", () => {
  const svg = gerarGrafico();
  assert.equal(svg, gerarGrafico());
  assert.match(svg, /^<svg /);
  assert.match(svg, /Rastreamento/);
  assert.match(svg, /55%/);
});

test("CLI: --version e comando desconhecido", () => {
  assert.equal(executar(["--version"]), 0);
  assert.equal(executar(["inexistente"]), 1);
  assert.equal(executar(["analisar"]), 1);
});
