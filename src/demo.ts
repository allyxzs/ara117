// demo.ts — demonstração determinística e offline do ARA 117.
// App fictício "FotoSocial" com permissões típicas de rede social.

import { analisar, simularRevogacao, CATALOGO } from "./privacidade.ts";
import type { Analise } from "./privacidade.ts";

export const DATA_REFERENCIA = "2026-12-16";
export const APP_DEMO = "FotoSocial (app fictício)";
export const ATIVAS_DEMO = [
  "localizacao-precisa", "camera", "microfone", "contatos",
  "fotos-todas", "rastreamento", "notificacoes",
];

export interface Demo {
  agente: string;
  dataReferencia: string;
  app: string;
  analise: Analise;
  cenarioMinimo: { ativas: string[]; exposicao: number; nivel: string };
  revogandoSensivel: { antes: number; depois: number; queda: number };
}

export function executarDemo(): Demo {
  const analise = analisar(ATIVAS_DEMO);
  const minimo = analisar(["camera", "notificacoes"]);
  return {
    agente: "ara117",
    dataReferencia: DATA_REFERENCIA,
    app: APP_DEMO,
    analise,
    cenarioMinimo: {
      ativas: minimo.ativas, exposicao: minimo.exposicao, nivel: minimo.nivel,
    },
    revogandoSensivel: simularRevogacao(
      ATIVAS_DEMO, ["localizacao-precisa", "contatos", "rastreamento"],
    ),
  };
}

export function relatorioDemo(demo: Demo): string {
  const a = demo.analise;
  const linhas: string[] = [];
  linhas.push(`ARA 117 · Privacidade Essencial — demo offline (${demo.dataReferencia})`);
  linhas.push(`App analisado: ${demo.app}`);
  linhas.push(`Permissões ativas: ${a.ativas.length} de ${CATALOGO.length} ` +
    `(${a.sensiveisAtivas} sensíveis)`);
  linhas.push(`Exposição estimada: ${a.exposicao}% (nível ${a.nivel}; ` +
    `peso ${a.pesoAtivo}/${a.pesoTotal})`);
  linhas.push("");
  linhas.push("Por categoria:");
  for (const c of a.porCategoria) {
    linhas.push(`  ${c.categoria.padEnd(22)} ${c.ativas}/${c.total} ativas · ${c.exposicao}%`);
  }
  linhas.push("");
  linhas.push("Revogue primeiro (sensíveis, da mais pesada):");
  for (const r of a.recomendacoes) {
    linhas.push(`  - ${r.nome} (peso ${r.peso}): ${r.dica}`);
  }
  linhas.push("");
  linhas.push(`Se revogar localização precisa, contatos e rastreamento: ` +
    `${demo.revogandoSensivel.antes}% → ${demo.revogandoSensivel.depois}% ` +
    `(queda de ${demo.revogandoSensivel.queda} pontos).`);
  linhas.push(`Cenário mínimo (só câmera + notificações): ` +
    `${demo.cenarioMinimo.exposicao}% (nível ${demo.cenarioMinimo.nivel}).`);
  linhas.push("");
  linhas.push("Estimativa educacional ponderada — não mede o que um app");
  linhas.push("específico faz com os dados. Nada sai desta máquina.");
  return linhas.join("\n") + "\n";
}
