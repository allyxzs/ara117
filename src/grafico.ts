// grafico.ts — SVG determinístico gerado pelo próprio código:
// exposição por categoria no cenário da demo.

import { executarDemo } from "./demo.ts";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function gerarGrafico(): string {
  const demo = executarDemo();
  const cats = demo.analise.porCategoria;
  const W = 820, linhaH = 44, topo = 92;
  const H = topo + cats.length * linhaH + 56;
  const x0 = 210, largura = 500;
  const partes: string[] = [];
  partes.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`);
  partes.push(`<defs><linearGradient id="fundo" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="#1d0b26"/><stop offset="1" stop-color="#2b1038"/></linearGradient>` +
    `<linearGradient id="barra" x1="0" y1="0" x2="1" y2="0">` +
    `<stop offset="0" stop-color="#a855f7"/><stop offset="1" stop-color="#e879f9"/></linearGradient></defs>`);
  partes.push(`<rect width="${W}" height="${H}" fill="url(#fundo)"/>`);
  partes.push(`<text x="36" y="44" font-family="sans-serif" font-size="24" font-weight="bold" fill="#f5e8ff">ARA 117 · Privacidade Essencial</text>`);
  partes.push(`<text x="36" y="70" font-family="sans-serif" font-size="14" fill="#c4b5d9">Exposição por categoria — ${esc(demo.app)} · total ${demo.analise.exposicao}% (${esc(demo.analise.nivel)})</text>`);
  cats.forEach((c, i) => {
    const y = topo + i * linhaH;
    const w = Math.round((largura * c.exposicao) / 100);
    partes.push(`<text x="36" y="${y + 20}" font-family="sans-serif" font-size="14" fill="#e9d5ff">${esc(c.categoria)}</text>`);
    partes.push(`<rect x="${x0}" y="${y + 4}" width="${largura}" height="18" rx="9" fill="#ffffff" fill-opacity="0.10"/>`);
    if (w > 0) partes.push(`<rect x="${x0}" y="${y + 4}" width="${w}" height="18" rx="9" fill="url(#barra)"/>`);
    partes.push(`<text x="${x0 + largura + 14}" y="${y + 20}" font-family="sans-serif" font-size="14" font-weight="bold" fill="#f0abfc">${c.exposicao}%</text>`);
    partes.push(`<text x="${x0}" y="${y + 38}" font-family="sans-serif" font-size="11" fill="#a78bca">${c.ativas} de ${c.total} permissões ativas</text>`);
  });
  partes.push(`<text x="36" y="${H - 18}" font-family="sans-serif" font-size="12" fill="#a78bca">Estimativa educacional local · demo de ${demo.dataReferencia} · nada sai desta máquina</text>`);
  partes.push(`</svg>`);
  return partes.join("\n") + "\n";
}
