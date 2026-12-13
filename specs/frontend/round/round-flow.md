# Rodada: configurações, carta secreta, chute final e resultado

Status: aprovada

## Descrição

Tudo que acontece depois do lobby: host configura e inicia, cada um vê a própria carta, host encerra, impostores são revelados e chutam, todos veem o resultado e o placar.

## Comportamento

- **Lobby (host):** painel de configurações — impostores (stepper 1…máximo para os conectados), categoria (grade de chips com ícone, incluindo "Misturado"), tempo do chute (30/60/90/120 s). Não-host vê as configurações em modo leitura.
- **Iniciar:** contagem 3-2-1 em tela cheia para todos; então a carta.
- **PLAYING:** categoria no topo; carta 3D virada para baixo com "Segure para ver". Segurando: vira e mostra a palavra (tripulação) ou IMPOSTOR (impostor). Soltar esconde. Contador discreto de tempo decorrido. Lista compacta dos jogadores. Host tem "Encerrar rodada" com confirmação. Espectador vê "Rodada em andamento — você entra na próxima".
- **Encerrar:** contagem 3-2-1 + blackout → holofote revelando o(s) impostor(es) com glitch.
- **LAST_GUESS:**
  - impostor: campo estilo terminal "Qual era a palavra?" + enviar; timer em anel; após enviar, "Chute enviado".
  - demais: "O impostor está chutando…" com o timer; tripulação ainda vê a palavra.
  - host: "Pular chute".
- **RESULT:** palavra revelada gigante; chutes de cada impostor (✔/✘); faixa do vencedor; placar ordenado com +pontos animados. Host: "Nova rodada" e "Voltar ao lobby".

## Estados

- Reconectando durante qualquer fase: faixa de reconexão, carta continua acessível.
- Voltou no meio da rodada sendo jogador ativo: volta direto para a carta.
- Timer calculado por `phaseEndsAt + clockOffset`.

## Textos de UI (rascunho)

- "Segure para ver sua carta" · "Você é o IMPOSTOR" · "Categoria: {nome}"
- "Encerrar rodada?" / "Todo mundo vai descobrir quem era o impostor."
- "Quem era o impostor…" · "Qual era a palavra?" · "Chute enviado. Agora é torcer."
- "O impostor está tentando adivinhar…"
- "A tripulação venceu!" · "O impostor roubou a vitória!"
- Erros: NOT_ENOUGH_PLAYERS "Precisa de pelo menos 3 pessoas online." · TOO_MANY_IMPOSTORS "Impostores demais para quem está online." · ALREADY_GUESSED "Você já chutou." · NOT_IMPOSTOR / WRONG_PHASE mensagens genéricas.

## Animações (versão reduzida entre parênteses)

- Contagem 3-2-1 com escala e flash (números com fade).
- Carta: flip 3D com brilho ciano (crew) ou glitch vermelho + tremor + vibração (impostor) (troca sem flip, sem glitch, vibração mantida).
- Holofote varrendo até o impostor (aparece direto).
- Timer: anel que esvazia, muda para vermelho e treme nos últimos 10 s com tique sonoro (sem tremor).
- Resultado: acerto do impostor = tela "corrompida" vermelha + shake; erro = confete ciano (sem shake/confete; faixa colorida).
- Sons curtos (início, flip, tique, revelação, vitória) com botão de mudo persistido; mudo até o primeiro toque.

## Casos de borda

- Host sai durante a rodada → novo host recebe os controles na hora.
- Impostor desconectado no chute → "aguardando {nome}…"; prazo vence → sem chute.
- Todos os impostores saíram → resultado direto.

## Definition of done

- Vitest: componentes por fase a partir de fixtures (impostor nunca renderiza a palavra; host vê controles; espectador vê aviso); stepper respeita máximo; timer com offset.
- E2E: rodada completa com 3 jogadores (impostor chuta certo e errado); jogador recarrega no meio da rodada e vê a mesma carta; impostor recarrega no chute e ainda pode chutar.

## Entrega

- Data: 2026-12-13 — branch `main` — impacto: funcionalidade principal.
- Arquivos: `features/lobby/SettingsPanel`, `features/round/*`, `features/last-guess/*`, `features/result/*`, `features/shell/{GameShell,GameHeader,SoundToggle}`, `lib/{sound,time,round,countdown}.ts`, `hooks/useCountdown.ts`.
- Testes: componentes de cada fase, utils, som e countdown (Vitest); `e2e/round.spec.ts` com rodada completa (acerto e erro), reload no meio e reload do impostor no chute.
- Divergências: o blackout da contagem some em corte seco (sem fade); a rodada não tem contagem de início, só a de encerramento.
