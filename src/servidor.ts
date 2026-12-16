// servidor.ts — HTTP local do ARA 117, só em 127.0.0.1:1170.

import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { executarDemo } from "./demo.ts";
import { paginaHtml } from "./pagina.ts";
import { analisar, CATALOGO, ErroPrivacidade } from "./privacidade.ts";

export const PORTA_PADRAO = 1170;
export const VERSAO = "1.0.0";
const LIMITE = 1024 * 1024;

function json(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
  });
  res.end(corpo);
}

async function lerJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const pedacos: Buffer[] = [];
  let total = 0;
  for await (const pedaco of req) {
    const b = pedaco as Buffer;
    total += b.length;
    if (total > LIMITE) throw new ErroPrivacidade("corpo grande demais");
    pedacos.push(b);
  }
  let dados: unknown;
  try {
    dados = JSON.parse(Buffer.concat(pedacos).toString("utf8"));
  } catch {
    throw new ErroPrivacidade("corpo não é JSON válido");
  }
  if (typeof dados !== "object" || dados === null) {
    throw new ErroPrivacidade("corpo precisa ser um objeto JSON");
  }
  return dados as Record<string, unknown>;
}

export function criarServidor(): Server {
  const demo = executarDemo();
  return createServer(async (req, res) => {
    const caminho = new URL(req.url ?? "/", "http://127.0.0.1").pathname;
    try {
      if (caminho === "/") {
        if (req.method !== "GET") return json(res, 405, { ok: false, erro: "método não permitido" });
        const html = paginaHtml(demo);
        res.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "content-length": Buffer.byteLength(html),
          "cache-control": "no-store",
        });
        return res.end(html);
      }
      if (caminho === "/api/health") {
        return json(res, 200, {
          ok: true, agente: "ara117", nome: "Privacidade Essencial",
          versao: VERSAO, porta: PORTA_PADRAO,
        });
      }
      if (caminho === "/api/demo") return json(res, 200, { ok: true, demo });
      if (caminho === "/api/catalogo") {
        return json(res, 200, { ok: true, permissoes: CATALOGO });
      }
      if (caminho === "/api/analisar") {
        if (req.method !== "POST") return json(res, 405, { ok: false, erro: "use POST /api/analisar" });
        const corpo = await lerJson(req);
        return json(res, 200, { ok: true, analise: analisar(corpo.ativas) });
      }
      return json(res, 404, { ok: false, erro: `rota não encontrada: ${caminho}` });
    } catch (erro) {
      if (erro instanceof ErroPrivacidade) {
        return json(res, 400, { ok: false, erro: erro.message });
      }
      return json(res, 500, { ok: false, erro: "erro interno" });
    }
  });
}

export function servir(porta: number = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 117 · Privacidade Essencial em http://127.0.0.1:${porta}/`);
    console.log("Só nesta máquina. Ctrl+C para fechar.");
  });
  return servidor;
}
