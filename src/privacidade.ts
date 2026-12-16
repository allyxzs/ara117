// privacidade.ts — núcleo do ARA 117 · Privacidade Essencial.
//
// Catálogo didático de permissões de celular/navegador: o que cada uma
// expõe, quanto pesa na sua exposição e como reduzir. A análise é uma
// estimativa educacional ponderada — não mede o que um app específico
// faz de verdade com os dados. Tudo local, zero dependências.

export class ErroPrivacidade extends Error {}

export interface Permissao {
  id: string;
  nome: string;
  categoria: string;
  peso: number; // 1 (leve) a 10 (muito sensível)
  sensivel: boolean;
  expoe: string;
  risco: string;
  dica: string;
}

export const CATALOGO: Permissao[] = [
  { id: "localizacao-precisa", nome: "Localização precisa", categoria: "Onde você está", peso: 10, sensivel: true,
    expoe: "Sua posição exata, em tempo real ou em histórico.",
    risco: "Revela casa, trabalho, rotina e lugares que você frequenta.",
    dica: "Prefira localização aproximada e só durante o uso do app." },
  { id: "localizacao-aproximada", nome: "Localização aproximada", categoria: "Onde você está", peso: 5, sensivel: false,
    expoe: "A região/bairro onde você está, sem o ponto exato.",
    risco: "Ainda permite inferir cidade e deslocamentos grandes.",
    dica: "Suficiente para clima e notícias locais; negue a precisa." },
  { id: "microfone", nome: "Microfone", categoria: "Sensores", peso: 9, sensivel: true,
    expoe: "Áudio do ambiente quando o app grava.",
    risco: "Conversas próximas podem ser captadas em gravações.",
    dica: "Libere só para apps de áudio/vídeo e revogue depois." },
  { id: "camera", nome: "Câmera", categoria: "Sensores", peso: 8, sensivel: true,
    expoe: "Imagens do que a câmera vê quando ativada.",
    risco: "Fotos e vídeos podem carregar localização nos metadados.",
    dica: "Use o seletor de fotos do sistema em vez de acesso total." },
  { id: "contatos", nome: "Contatos", categoria: "Pessoas e arquivos", peso: 8, sensivel: true,
    expoe: "Nomes, telefones e e-mails da sua agenda inteira.",
    risco: "Expõe dados de terceiros que nunca consentiram.",
    dica: "Quase nenhum app precisa da agenda toda; negue por padrão." },
  { id: "fotos-todas", nome: "Todas as fotos", categoria: "Pessoas e arquivos", peso: 7, sensivel: true,
    expoe: "Sua galeria completa, incluindo prints e documentos.",
    risco: "Prints de senhas, documentos e conversas vão junto.",
    dica: "Escolha fotos selecionadas em vez da galeria inteira." },
  { id: "arquivos", nome: "Arquivos do aparelho", categoria: "Pessoas e arquivos", peso: 7, sensivel: true,
    expoe: "Documentos baixados e pastas compartilhadas.",
    risco: "Um app curioso lê o que outros apps salvaram.",
    dica: "Compartilhe arquivo a arquivo pelo seletor do sistema." },
  { id: "rastreamento", nome: "Rastreamento entre apps", categoria: "Rastreamento", peso: 8, sensivel: true,
    expoe: "Seu comportamento em outros apps e sites (identificador de publicidade).",
    risco: "Monta um perfil de interesses para anúncios e preços dinâmicos.",
    dica: "Peça para não rastrear e apague o identificador de publicidade." },
  { id: "cookies-terceiros", nome: "Cookies de terceiros", categoria: "Rastreamento", peso: 6, sensivel: false,
    expoe: "Sua navegação em sites que usam o mesmo rastreador.",
    risco: "Um único rastreador pode estar em milhares de sites.",
    dica: "Bloqueie cookies de terceiros no navegador." },
  { id: "notificacoes", nome: "Notificações", categoria: "Interação", peso: 3, sensivel: false,
    expoe: "Um canal para o app te chamar a qualquer hora.",
    risco: "Mais distração do que dado; pode vazar conteúdo na tela bloqueada.",
    dica: "Oculte o conteúdo na tela bloqueada e silencie apps barulhentos." },
  { id: "bluetooth", nome: "Bluetooth / dispositivos próximos", categoria: "Sensores", peso: 5, sensivel: false,
    expoe: "Aparelhos e balizas (beacons) perto de você.",
    risco: "Beacons em lojas estimam sua posição dentro do prédio.",
    dica: "Desligue a busca por dispositivos próximos quando não usar." },
  { id: "saude", nome: "Dados de saúde", categoria: "Corpo", peso: 10, sensivel: true,
    expoe: "Passos, sono, batimentos, ciclo, peso e treinos.",
    risco: "Dados de saúde são dos mais sensíveis e difíceis de apagar.",
    dica: "Compartilhe só o tipo de dado que o app realmente usa." },
  { id: "calendario", nome: "Calendário", categoria: "Pessoas e arquivos", peso: 6, sensivel: false,
    expoe: "Compromissos, lugares, participantes e horários.",
    risco: "Sua agenda desenha sua rotina e suas relações.",
    dica: "Apps de reunião raramente precisam de todos os calendários." },
  { id: "rede-local", nome: "Rede local (Wi-Fi de casa)", categoria: "Rastreamento", peso: 5, sensivel: false,
    expoe: "Outros aparelhos na sua rede doméstica.",
    risco: "Ajuda a identificar sua casa e os dispositivos dela.",
    dica: "Negue para apps que não controlam aparelhos da casa." },
];

const POR_ID = new Map(CATALOGO.map((p) => [p.id, p]));
export const PESO_TOTAL = CATALOGO.reduce((s, p) => s + p.peso, 0);

export interface CategoriaExposicao {
  categoria: string;
  ativas: number;
  total: number;
  exposicao: number; // 0–100 dentro da categoria
}

export interface Analise {
  ativas: string[];
  exposicao: number; // 0–100 ponderado
  nivel: string;
  pesoAtivo: number;
  pesoTotal: number;
  sensiveisAtivas: number;
  porCategoria: CategoriaExposicao[];
  recomendacoes: { id: string; nome: string; peso: number; dica: string }[];
  resumo: string;
}

export function nivelDe(exposicao: number): string {
  if (exposicao < 25) return "baixo";
  if (exposicao < 50) return "moderado";
  if (exposicao < 75) return "alto";
  return "crítico";
}

export function analisar(ativasBrutas: unknown): Analise {
  if (!Array.isArray(ativasBrutas)) {
    throw new ErroPrivacidade("informe a lista de permissões ativas (array de ids)");
  }
  const ativas: string[] = [];
  for (const item of ativasBrutas) {
    if (typeof item !== "string" || !POR_ID.has(item)) {
      throw new ErroPrivacidade(
        `permissão desconhecida: ${String(item)} (ids válidos: ${CATALOGO.map((p) => p.id).join(", ")})`,
      );
    }
    if (!ativas.includes(item)) ativas.push(item);
  }
  const pesoAtivo = ativas.reduce((s, id) => s + (POR_ID.get(id)?.peso ?? 0), 0);
  const exposicao = Math.round((100 * pesoAtivo) / PESO_TOTAL);

  const categorias = [...new Set(CATALOGO.map((p) => p.categoria))];
  const porCategoria = categorias.map((categoria) => {
    const doGrupo = CATALOGO.filter((p) => p.categoria === categoria);
    const pesoGrupo = doGrupo.reduce((s, p) => s + p.peso, 0);
    const pesoAtivoGrupo = doGrupo
      .filter((p) => ativas.includes(p.id))
      .reduce((s, p) => s + p.peso, 0);
    return {
      categoria,
      ativas: doGrupo.filter((p) => ativas.includes(p.id)).length,
      total: doGrupo.length,
      exposicao: Math.round((100 * pesoAtivoGrupo) / pesoGrupo),
    };
  });

  const recomendacoes = ativas
    .map((id) => POR_ID.get(id) as Permissao)
    .filter((p) => p.sensivel)
    .sort((a, b) => b.peso - a.peso || a.id.localeCompare(b.id))
    .map((p) => ({ id: p.id, nome: p.nome, peso: p.peso, dica: p.dica }));

  const sensiveisAtivas = recomendacoes.length;
  const resumo =
    ativas.length === 0
      ? "Nenhuma permissão ativa: exposição mínima. O app funciona no modo mais privado."
      : `${ativas.length} de ${CATALOGO.length} permissões ativas (${sensiveisAtivas} sensíveis): ` +
        `exposição ${nivelDe(exposicao)} de ${exposicao}%. ` +
        (recomendacoes.length
          ? `Comece revogando: ${recomendacoes[0].nome}.`
          : "Nenhuma permissão sensível ativa — bom sinal.");

  return {
    ativas,
    exposicao,
    nivel: nivelDe(exposicao),
    pesoAtivo,
    pesoTotal: PESO_TOTAL,
    sensiveisAtivas,
    porCategoria,
    recomendacoes,
    resumo,
  };
}

// Quanto a exposição cai se você revogar um conjunto de permissões.
export function simularRevogacao(ativas: string[], revogar: string[]): {
  antes: number; depois: number; queda: number;
} {
  const antes = analisar(ativas).exposicao;
  const restantes = ativas.filter((id) => !revogar.includes(id));
  const depois = analisar(restantes).exposicao;
  return { antes, depois, queda: antes - depois };
}
