# ARA 117 · Privacidade Essencial

![Demonstração do ARA 117](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="Logo do ARA 117: cadeado dentro de um anel roxo de exposição">

**Dados pessoais, permissões e rastreamento explicados sem juridiquês.**
Ligue e desligue as permissões de um app e veja, ao vivo, quanto da sua
vida fica exposta — e o que revogar primeiro. Tudo roda na sua máquina:
sem conta, sem nuvem, sem telemetria.

## O que ele faz

- **Catálogo de 14 permissões** (localização, microfone, contatos, fotos,
  rastreamento entre apps, saúde…), cada uma com o que expõe, o risco e
  uma dica prática — em português claro.
- **Índice de exposição ponderado** (peso 1–10 por permissão): um anel
  mostra o percentual e o nível (baixo, moderado, alto, crítico).
- **Exposição por categoria** — onde você está, sensores, pessoas e
  arquivos, rastreamento, interação, corpo.
- **“Revogue primeiro”**: as permissões sensíveis ativas, da mais pesada
  para a mais leve, com a dica de cada uma.
- **Simulação de queda**: quanto a exposição cai ao revogar um conjunto.

> **Ressalva honesta:** o índice é uma estimativa educacional ponderada,
> não uma medição do que um app específico faz com os seus dados. Ele
> serve para aprender e decidir — não é uma auditoria de segurança.

## Demonstração (saída real)

```console
$ ./bin/ara117 demo
ARA 117 · Privacidade Essencial — demo offline (2026-12-16)
App analisado: FotoSocial (app fictício)
Permissões ativas: 7 de 14 (6 sensíveis)
Exposição estimada: 55% (nível alto; peso 53/97)

Por categoria:
  Onde você está         1/2 ativas · 67%
  Sensores               2/3 ativas · 77%
  Pessoas e arquivos     2/4 ativas · 54%
  Rastreamento           1/3 ativas · 42%
  Interação              1/1 ativas · 100%
  Corpo                  0/1 ativas · 0%

Se revogar localização precisa, contatos e rastreamento: 55% → 28% (queda de 27 pontos).
Cenário mínimo (só câmera + notificações): 11% (nível baixo).
```

## A interface

Painel escuro ameixa com vidro fosco e neon roxo: o anel de exposição é
o herói e responde na hora a cada interruptor.

![Print da interface do ARA 117](assets/print.png)

![Gráfico de exposição por categoria](assets/grafico.svg)

## Como rodar

Requer Node.js 22 ou mais novo. Zero dependências — nada para instalar.

```bash
./bin/ara117 demo                              # demonstração offline
./bin/ara117 analisar exemplo/permissoes.json  # analisa um arquivo seu
./bin/ara117 catalogo                          # lista as 14 permissões
./bin/ara117 serve                             # painel em http://127.0.0.1:1170/
make check                                     # testes + gráfico byte a byte
```

O arquivo de análise é um JSON simples: `{"ativas": ["camera", "contatos"]}`.

## API local (127.0.0.1:1170)

| Rota | O que devolve |
|---|---|
| `GET /api/health` | `{"ok":true,"agente":"ara117","porta":1170}` |
| `GET /api/demo` | a demonstração determinística em JSON |
| `GET /api/catalogo` | as 14 permissões com peso, risco e dica |
| `POST /api/analisar` | `{"ativas":[...]}` → exposição, categorias e recomendações |

## Testes

```bash
node --test tests/*.test.ts   # núcleo, demo/gráfico determinísticos e servidor
```

## Privacidade

O servidor escuta só em `127.0.0.1:1170`, não faz nenhuma chamada de
rede externa e não grava nada em disco. A ferramenta que ensina
privacidade tinha que ser privada.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
