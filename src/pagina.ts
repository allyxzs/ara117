// pagina.ts — UI do ARA 117: escuro ameixa, vidro fosco, neon roxo.
// Herói: anel de percentual de exposição. Interação: ligar/desligar
// permissões e ver o anel, as categorias e as dicas mudarem ao vivo
// (via POST /api/analisar, tudo local).

import { CATALOGO } from "./privacidade.ts";
import type { Demo } from "./demo.ts";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function paginaHtml(demo: Demo): string {
  const a = demo.analise;
  const circ = 2 * Math.PI * 84;
  const traco = ((circ * a.exposicao) / 100).toFixed(1);
  const categorias = [...new Set(CATALOGO.map((p) => p.categoria))];
  const grupos = categorias.map((cat) => {
    const itens = CATALOGO.filter((p) => p.categoria === cat).map((p) => {
      const ligada = a.ativas.includes(p.id) ? " checked" : "";
      const selo = p.sensivel ? `<span class="selo">sensível</span>` : "";
      return `<label class="perm">
        <input type="checkbox" value="${p.id}"${ligada}>
        <span class="trilho"><span class="bola"></span></span>
        <span class="perm-txt"><strong>${esc(p.nome)} ${selo}</strong>
        <small>${esc(p.expoe)}</small></span>
        <span class="peso">${p.peso}</span></label>`;
    }).join("\n");
    return `<section class="vidro grupo"><h3>${esc(cat)}</h3>${itens}</section>`;
  }).join("\n");

  const barras = a.porCategoria.map((c) =>
    `<div class="cat"><span>${esc(c.categoria)}</span>` +
    `<div class="barra"><i data-cat="${esc(c.categoria)}" style="width:${c.exposicao}%"></i></div>` +
    `<b data-catv="${esc(c.categoria)}">${c.exposicao}%</b></div>`).join("\n");

  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 117 · Privacidade Essencial</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;color:#f5e8ff;
background:radial-gradient(900px 500px at 85% -10%,#4c1d95 0,transparent 60%),
radial-gradient(700px 500px at -10% 110%,#701a4d 0,transparent 55%),
linear-gradient(160deg,#160722,#240b33 60%,#1d0b26);min-height:100vh}
main{max-width:1120px;margin:0 auto;padding:28px 20px 48px}
nav{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:22px}
nav span{padding:7px 16px;border-radius:999px;border:1px solid #a855f755;
background:#ffffff10;font-size:13px}nav .ativo{background:#a855f7;color:#fff;
box-shadow:0 0 18px #a855f788}
h1{font-size:40px;margin:0 0 6px}h1 em{color:#e879f9;font-style:normal;
text-shadow:0 0 22px #e879f966}
.sub{color:#c4b5d9;max-width:640px;line-height:1.55}
.grade{display:grid;grid-template-columns:340px 1fr;gap:18px;margin-top:24px}
@media(max-width:820px){.grade{grid-template-columns:1fr}}
.vidro{background:#ffffff0d;border:1px solid #ffffff1f;border-radius:24px;
padding:22px;backdrop-filter:blur(14px);box-shadow:0 18px 40px #0006}
.anel-wrap{text-align:center;position:sticky;top:20px}
.anel{position:relative;width:210px;height:210px;margin:6px auto}
.anel svg{transform:rotate(-90deg)}
.anel .num{position:absolute;inset:0;display:flex;flex-direction:column;
align-items:center;justify-content:center}
.anel .num b{font-size:58px;line-height:1;text-shadow:0 0 26px #e879f988}
.anel .num small{color:#c4b5d9;letter-spacing:.14em;text-transform:uppercase;font-size:11px}
.nivel{display:inline-block;padding:5px 16px;border-radius:999px;background:#a855f733;
border:1px solid #a855f7;color:#f0abfc;font-weight:700}
#resumo{color:#e9d5ff;line-height:1.55;font-size:14px}
.cat{display:grid;grid-template-columns:130px 1fr 46px;gap:10px;align-items:center;
font-size:13px;margin:9px 0;color:#e9d5ff}
.barra{height:10px;border-radius:99px;background:#ffffff14;overflow:hidden}
.barra i{display:block;height:100%;border-radius:99px;transition:width .45s;
background:linear-gradient(90deg,#a855f7,#e879f9);box-shadow:0 0 12px #e879f988}
.grupo{margin-bottom:16px}.grupo h3{margin:0 0 12px;color:#f0abfc;font-size:15px;
letter-spacing:.06em;text-transform:uppercase}
.perm{display:flex;gap:12px;align-items:center;padding:11px 12px;border-radius:16px;
cursor:pointer;border:1px solid transparent}
.perm:hover{background:#ffffff08;border-color:#ffffff14}
.perm input{display:none}
.trilho{flex:0 0 46px;height:26px;border-radius:99px;background:#ffffff1a;
position:relative;transition:.25s;border:1px solid #ffffff2a}
.bola{position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;
background:#c4b5d9;transition:.25s}
.perm input:checked+.trilho{background:#a855f7;box-shadow:0 0 14px #a855f799}
.perm input:checked+.trilho .bola{left:22px;background:#fff}
.perm-txt{flex:1}.perm-txt strong{display:block;font-size:15px}
.perm-txt small{color:#c4b5d9;line-height:1.4}
.selo{font-size:10px;background:#e879f92b;color:#f0abfc;border:1px solid #e879f966;
padding:2px 8px;border-radius:99px;vertical-align:2px}
.peso{font-weight:800;color:#e879f9;font-size:18px}
#dicas li{margin:8px 0;line-height:1.5;color:#e9d5ff}
footer{color:#a78bca;font-size:13px;margin-top:26px;line-height:1.6}
</style></head><body><main>
<nav><span class="ativo">Permissões</span><span>Rastreamento</span>
<span>Dados pessoais</span><span>Reduzir exposição</span></nav>
<h1>Privacidade <em>Essencial</em></h1>
<p class="sub">Dados pessoais, permissões e rastreamento explicados sem juridiquês.
Ligue e desligue as permissões de um app fictício e veja, ao vivo, quanto da
sua vida fica exposta — e o que revogar primeiro.</p>
<div class="grade">
<div><section class="vidro anel-wrap">
<div class="anel"><svg width="210" height="210">
<circle cx="105" cy="105" r="84" fill="none" stroke="#ffffff14" stroke-width="16"/>
<circle id="arco" cx="105" cy="105" r="84" fill="none" stroke="url(#g)"
stroke-width="16" stroke-linecap="round" stroke-dasharray="${traco} ${circ.toFixed(1)}"/>
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#a855f7"/><stop offset="1" stop-color="#e879f9"/>
</linearGradient></defs></svg>
<div class="num"><b id="pct">${a.exposicao}%</b><small>de exposição</small></div></div>
<span class="nivel" id="nivel">nível ${esc(a.nivel)}</span>
<p id="resumo">${esc(a.resumo)}</p>
<div id="cats">${barras}</div>
</section></div>
<div>${grupos}
<section class="vidro"><h3 style="margin:0 0 8px;color:#f0abfc">Revogue primeiro</h3>
<ul id="dicas">${a.recomendacoes.map((r) =>
    `<li><strong>${esc(r.nome)}</strong> — ${esc(r.dica)}</li>`).join("")}</ul></section>
</div></div>
<footer>Estimativa educacional ponderada (peso 1–10 por permissão), não uma
medição do que um app específico faz. Roda só em 127.0.0.1:1170, sem rede
externa e sem telemetria — suas escolhas aqui não saem desta máquina.</footer>
</main><script>
const CIRC=${circ.toFixed(1)};
async function atualizar(){
  const ativas=[...document.querySelectorAll('.perm input:checked')].map(i=>i.value);
  const r=await fetch('/api/analisar',{method:'POST',
    headers:{'content-type':'application/json'},body:JSON.stringify({ativas})});
  const d=await r.json(); if(!d.ok) return;
  const a=d.analise;
  document.getElementById('pct').textContent=a.exposicao+'%';
  document.getElementById('nivel').textContent='nível '+a.nivel;
  document.getElementById('resumo').textContent=a.resumo;
  document.getElementById('arco').setAttribute('stroke-dasharray',
    (CIRC*a.exposicao/100).toFixed(1)+' '+CIRC);
  for(const c of a.porCategoria){
    const i=document.querySelector('[data-cat="'+c.categoria+'"]');
    const b=document.querySelector('[data-catv="'+c.categoria+'"]');
    if(i)i.style.width=c.exposicao+'%'; if(b)b.textContent=c.exposicao+'%';
  }
  document.getElementById('dicas').innerHTML=a.recomendacoes.length
    ? a.recomendacoes.map(r=>'<li><strong>'+r.nome+'</strong> — '+r.dica+'</li>').join('')
    : '<li>Nenhuma permissão sensível ativa. Bom sinal!</li>';
}
document.querySelectorAll('.perm input').forEach(i=>i.addEventListener('change',atualizar));
</script></body></html>`;
}
