// main.ts — CLI do ARA 117 · Privacidade Essencial.
//
//   bin/ara117 demo [--json]
//   bin/ara117 analisar exemplo/permissoes.json [--json]
//   bin/ara117 catalogo
//   bin/ara117 grafico [arquivo]
//   bin/ara117 serve [--porta 1170]

import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { executarDemo, relatorioDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO, VERSAO } from "./servidor.ts";
import { analisar, CATALOGO, ErroPrivacidade } from "./privacidade.ts";

const AJUDA = `ARA 117 · Privacidade Essencial ${VERSAO}
Dados pessoais, permissões e rastreamento explicados sem juridiquês.

Uso:
  ./bin/ara117 demo                 demonstração offline (app fictício)
  ./bin/ara117 demo --json          a mesma demo em JSON
  ./bin/ara117 analisar <arq.json>  analisa {"ativas": ["camera", ...]}
  ./bin/ara117 catalogo             lista as permissões e seus pesos
  ./bin/ara117 grafico [arq.svg]    gráfico de exposição por categoria
  ./bin/ara117 serve                painel em http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara117 --version            versão

Estimativa educacional ponderada, 100% local: nada sai desta máquina.
`;

export function executar(argv: string[]): number {
  const [comando, ...args] = argv;
  try {
    switch (comando) {
      case undefined:
      case "help":
      case "--help":
      case "-h":
        console.log(AJUDA);
        return 0;
      case "--version":
      case "-v":
        console.log(`ara117 ${VERSAO}`);
        return 0;
      case "demo": {
        const demo = executarDemo();
        if (args.includes("--json")) {
          console.log(JSON.stringify({ ok: true, demo }, null, 2));
        } else process.stdout.write(relatorioDemo(demo));
        return 0;
      }
      case "catalogo": {
        for (const p of CATALOGO) {
          console.log(`${p.id.padEnd(26)} peso ${String(p.peso).padStart(2)}  ` +
            `${p.sensivel ? "sensível " : "         "} ${p.nome} — ${p.expoe}`);
        }
        return 0;
      }
      case "analisar": {
        const arquivo = args.find((a) => !a.startsWith("--"));
        if (!arquivo) throw new ErroPrivacidade("uso: analisar <arquivo.json>");
        let dados: unknown;
        try {
          dados = JSON.parse(readFileSync(arquivo, "utf8"));
        } catch {
          throw new ErroPrivacidade(`não consegui ler JSON de ${arquivo}`);
        }
        const ativas = (dados as Record<string, unknown>)?.ativas;
        const analise = analisar(ativas);
        if (args.includes("--json")) {
          console.log(JSON.stringify({ ok: true, analise }, null, 2));
        } else {
          console.log(analise.resumo);
          for (const r of analise.recomendacoes) {
            console.log(`  revogue: ${r.nome} (peso ${r.peso}) — ${r.dica}`);
          }
        }
        return 0;
      }
      case "grafico": {
        const svg = gerarGrafico();
        const destino = args.find((a) => !a.startsWith("--"));
        if (destino) writeFileSync(destino, svg);
        else process.stdout.write(svg);
        return 0;
      }
      case "serve": {
        const i = args.indexOf("--porta");
        const porta = i >= 0 ? Number(args[i + 1]) : PORTA_PADRAO;
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
          throw new ErroPrivacidade(`porta inválida: ${args[i + 1]}`);
        }
        servir(porta);
        return 0;
      }
      default:
        console.error(`comando desconhecido: ${comando}\n`);
        console.log(AJUDA);
        return 1;
    }
  } catch (erro) {
    if (erro instanceof ErroPrivacidade) {
      console.error(`erro: ${erro.message}`);
      return 1;
    }
    throw erro;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = executar(process.argv.slice(2));
}
