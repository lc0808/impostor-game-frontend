# Impostor Game — Frontend

> Nome do jogo ainda não definido — "Impostor Game" é provisório.

Cliente web (mobile-first) do jogo do impostor: criar/entrar em sala por código, lobby, carta secreta durante a rodada (sem tempo, até o host encerrar), revelação dos impostores com chute final e resultado. Visual **chamativo e cheio de efeitos**, mas sem nunca atrapalhar a leitura do estado do jogo nem a reconexão.

> Responda e escreva textos de UI e documentação em **português**. Código e commits em **inglês** (conventional commits).
> Backend em repositório separado: `../impostor-game-backend` — o CLAUDE.md de lá define o protocolo e é a fonte da verdade.

---

## Tech Stack

| Camada          | Tecnologia                                                                                                                |
| --------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Framework       | React 19 + TypeScript 6 (`strict`)                                                                                        |
| Build           | Vite 8                                                                                                                    |
| Rotas           | React Router 8 (import de `react-router`)                                                                                 |
| Estilo          | Tailwind CSS 4 (tokens em `@theme` no `src/styles/theme.css`)                                                             |
| Animação        | Motion (`motion/react`) para UI; `canvas-confetti` para comemorações; CSS para efeitos contínuos (grain, scanlines, glow) |
| Estado          | Zustand — um store de sessão/sala alimentado **só** pelo snapshot do servidor                                             |
| Tempo real      | `socket.io-client` 4                                                                                                      |
| Ícones / toasts | `lucide-react`, `sonner`                                                                                                  |
| Som             | Web Audio via `src/lib/sound.ts` (efeitos curtos, mudo por padrão até o 1º gesto, toggle persistido)                      |
| Testes          | Vitest + Testing Library + happy-dom; Playwright para E2E multi-jogador (vários contexts)                                 |
| Pacotes         | pnpm                                                                                                                      |

---

## Estrutura do Projeto

```
src/
├── main.tsx / App.tsx
├── protocol/                  # CÓPIA do contrato do backend (events, views, errors, version) — não editar só aqui; sem Zod (payloads como interfaces + limits.ts)
├── realtime/
│   ├── socket.ts              # Instância única do socket (autoConnect: false)
│   ├── connection.ts          # Único lugar que reage à conexão: auth no handshake, status, snapshot, offline/online do navegador
│   ├── instance.ts            # getConnection() — conexão única do app (setConnectionForTests nos testes)
│   └── emit.ts                # emitWithAck tipado com timeout → Promise<Ack<T>>
├── store/
│   ├── sessionStore.ts        # sessionToken, roomCode, lastName (localStorage) + status da conexão e notice (memória)
│   └── roomStore.ts           # RoomView atual + stateVersion + clockOffset
├── features/
│   ├── home/                  # Criar / entrar
│   ├── lobby/                 # Jogadores, configurações do host, código e convite
│   ├── round/                 # Carta secreta (segurar para ver) + botão "Encerrar rodada" do host
│   ├── last-guess/            # Revelação dos impostores + campo de chute com timer
│   └── result/                # Palavra, chutes, vencedor, placar
│       └── (cada feature: componentes, hooks e utils próprios + __tests__)
├── components/ui/             # Botão, Card, Modal, Avatar, Countdown, Badge... (design system)
├── components/fx/             # Efeitos: Background animado, Glitch, Particles, ScreenShake
├── lib/                       # sound, clock (offset do servidor), share, haptics (navigator.vibrate)
├── constants/uiMessages.ts    # TODOS os textos de UI, incluindo mensagem por ErrorCode
└── styles/theme.css
docs/
├── design-system.md           # Tokens, componentes, regras de animação
└── changelog.md
specs/frontend/<module>/*.md
e2e/                           # Playwright
```

---

## Comandos

```bash
pnpm install
pnpm dev               # http://localhost:5173 (VITE_SOCKET_URL aponta para o backend)
pnpm test              # Vitest
pnpm test:e2e          # Playwright (sobe front + back)
pnpm lint && pnpm typecheck
pnpm build
```

---

## Lições do "Quem Sou Eu" (`lc0808/whoami-frontend`) — o que NÃO repetir

| No quem sou eu                                                                                                                                     | Regra aqui                                                                                                                                               |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useDisconnectionRecovery`, `useRoomSync`, `useSocketHeartbeat`, `useRoomProtection`, `useRoomAccessGuard`... competindo para "consertar" o estado | **Um único fluxo**: socket conecta com token → servidor manda snapshot → store substitui. Sem heartbeat próprio, sem backoff manual (o Socket.IO já faz) |
| Sala e view do jogador salvas no `sessionStorage` e reidratadas                                                                                    | Só o `sessionToken` e o `roomCode` são persistidos. Estado de jogo vem sempre do servidor                                                                |
| Contextos com lógica pesada + `useGame_backup.ts`                                                                                                  | Store Zustand fino; regra em utils puros e testados; nada de arquivo `_backup`                                                                           |
| Rejoin com `playerId`                                                                                                                              | Reconexão só com `sessionToken` no `auth` do handshake                                                                                                   |
| `socket.on("error", ...)` genérico                                                                                                                 | `emitWithAck` → `{ ok, code }` → texto de `UI_MESSAGES.ERRORS[code]`                                                                                     |

---

## Conexão e Reconexão

- `sessionStore` persiste em `localStorage`: `{ sessionToken, roomCode }`. Abrir o app com token salvo → conecta automaticamente e cai na tela da fase atual.
- Status exibido globalmente (`ConnectionBadge`): `connected`, `reconnecting` (overlay discreto, jogo continua visível e congelado), `failed` (botão "Tentar de novo").
- `room:snapshot` → `roomStore.apply(view)`: ignora se `view.stateVersion <= atual`; recalcula `clockOffset = view.serverNow - Date.now()`.
- **A rota deriva do snapshot** (`view.phase`), não o contrário: componente nunca navega por conta própria para uma fase. URL `/sala/:code` é só para compartilhar/entrar.
- Ações do usuário (iniciar, encerrar rodada, chutar) desabilitam o botão até o ack; ack de erro mostra toast e o snapshot seguinte corrige a UI. Sem atualização otimista de estado do jogo.
- `session:replaced` → tela "Você abriu o jogo em outra aba" com botão para assumir de volta.
- Ack `ROOM_NOT_FOUND`/`SESSION_EXPIRED` → limpa sessão e volta para a home com aviso.
- `PROTOCOL_MISMATCH` → pede para recarregar a página.
- Única fase com timer é o chute final. Timers exibidos a partir de `phaseEndsAt + clockOffset`; nunca contador local que "começa do zero".

---

## Direção de Design

Conceito: **"Neon Noir / Interrogatório"** — sala escura, luz de holofote, néon e glitch. Suspense e paranoia divertida. Identidade própria: nada de personagens, sprites ou paleta que remetam a jogos existentes.

- **Paleta** (tokens em `theme.css`, não usar hex solto): fundo `#07060b` / superfícies `#12101c` e `#1b1830`; tripulação **ciano** `#22e4ff`; impostor **vermelho-néon** `#ff2e63`; destaque **ácido** `#c6ff3d`; texto `#f4f1ff` / `#a49fbf`. Cor de papel só aparece com significado (revelação e resultado).
- **Tipografia:** display `Unbounded` (títulos, código da sala, palavra secreta, gigante); texto `Inter`; números/timer `JetBrains Mono`.
- **Efeitos assinatura:**
  - fundo vivo: gradiente em movimento + grão + scanlines sutis + holofote que segue o ponteiro (desktop);
  - **carta secreta 3D**: flip com "segure para revelar" (soltar esconde — anti-espiada), glitch vermelho quando é IMPOSTOR, brilho ciano quando é palavra, vibração no celular;
  - lobby: avatares gerados (forma + cor a partir do `playerId`) entrando com spring; ponto pulsante de online/offline;
  - rodada em andamento: tela calma e tensa (respiração lenta do fundo, contador de tempo decorrido discreto), carta sempre à mão;
  - host encerra → contagem dramática 3-2-1 + blackout antes de revelar;
  - chute final: timer em anel que muda de cor e treme nos últimos 10 s, com tique sonoro; campo de texto em estilo "terminal";
  - revelação: holofote → nome do impostor com glitch; resultado do chute: acerto = tela "corrompida" vermelha + shake, erro = confete ciano.
- **Regras de animação:**
  - Respeitar `prefers-reduced-motion` (desliga shake, partículas e parallax; mantém fades curtos) e um toggle "efeitos reduzidos" nas configurações.
  - Animar só `transform`/`opacity`/`filter`; efeitos contínuos em CSS, não em JS por frame.
  - 60 fps em celular intermediário: partículas com limite e pausadas em aba oculta.
  - Efeito nunca atrasa ação: transições de fase ≤ 600 ms e interrompíveis por um snapshot novo.
- **Mobile-first:** a partida acontece com todos no mesmo ambiente, cada um no celular. Alvos de toque ≥ 44 px, nada essencial em hover, tela cheia sem scroll nas fases de jogo.
- **Acessibilidade:** contraste AA no texto, foco visível em néon, `aria-live` para troca de fase e resultado, sem informação só por cor.

---

## Regras de Arquitetura

- **Servidor manda:** o front nunca calcula papel, vencedor, acerto do chute ou próxima fase. Só exibe a `RoomView`.
- **Contrato:** tipos vêm de `src/protocol/` (cópia do backend). Mudou lá → copiar na mesma entrega; nunca redefinir tipos de evento em componente.
- **Socket só em `realtime/`:** componentes usam hooks (`useRoom()`, `useAction('guess:submit')`), nunca `socket.emit` direto.
- **Lógica fora do componente:** ordenar jogadores, formatar timer, derivar textos → utils puros em `features/<x>/utils` com teste.
- **Textos:** todos em `constants/uiMessages.ts` (`UI_MESSAGES.<SECAO>.<CHAVE>`), incluindo `UI_MESSAGES.ERRORS[ErrorCode]`. Nada de string solta no JSX. Texto orientado à ação, curto e com a "voz" do jogo (tom de suspense bem-humorado).
- **Segredo na tela:** a palavra só aparece enquanto o jogador segura a carta; nunca em `title`, `console`, URL ou toast.
- Nada de `any`; nada de `console.log` em produção (usar `lib/logger.ts`, silencioso em build).

---

## Estilo de Código

- Componentes funcionais, um por arquivo, `PascalCase.tsx`; hooks `useCamelCase.ts`; utils `camelCase.ts`.
- Identificadores e arquivos em inglês; UI, docs e JSDoc em português. Mesmo glossário do backend (Room, Host, Crew, Impostor, Secret word, Round, Phase...).
- Classes Tailwind via `cn()`; variantes de componente com `cva`. Sem CSS inline exceto valores dinâmicos de animação.
- **Toda função/componente tem JSDoc; nenhum comentário no corpo.** Exceção: `// Arrange / Act / Assert` em testes.

```ts
/**
 * Calcula os milissegundos restantes da fase considerando a diferença de relógio com o servidor.
 */
export function remainingMs(phaseEndsAt: number, clockOffset: number, now: number): number {
```

---

## Testes e TDD

**Red → Green → Refactor** em código novo e bugs. Sempre mostrar a saída real.

- **Vitest:** utils puros, `roomStore.apply` (versão antiga ignorada, offset de relógio), `emitWithAck` (timeout, erro), componentes de fase renderizando a partir de uma `RoomView` fixture (impostor não vê palavra, host vê controles, offline aparece).
- **Playwright E2E** (cenários sempre verdes):
  - 3 jogadores em contexts separados jogam uma rodada completa;
  - um jogador fecha a aba no meio da rodada, reabre e vê a mesma carta;
  - host encerra a rodada → impostor chuta → todos veem o resultado;
  - modo avião simulado (`context.setOffline`) → overlay de reconexão → volta sozinho;
  - segunda aba com a mesma sessão → primeira mostra "aberto em outra aba".
- Proibido `it.only`/`it.skip` commitado.

### Gate antes de commit

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

---

## Spec-Driven Development e Pair Programming

- Spec de tela em `specs/frontend/<module>/<feature>.md`: Descrição, Comportamento, Estados (incluindo reconectando/offline), Textos de UI, Erros por `ErrorCode`, Animações (e versão reduzida), Casos de borda, Definition of done.
- Fases 0 → 6 iguais às do backend (spec, descoberta, plano, red, green, refactor, documentação), com aprovação explícita na spec, no plano, no fim do refactor e antes do commit. Bugs começam na Fase 1.
- Fase 6: `docs/changelog.md` em "Não lançado" e `docs/design-system.md` quando surgir componente/efeito novo.
- Não ampliar escopo; não "melhorar" telas fora do pedido.

---

## Git

- `main` estável; branches `feat/...`, `fix/...`, `refactor/...`, `chore/...`.
- Conventional commits em inglês com escopo: `feat(reveal): ...`, `fix(reconnection): ...`, `style(lobby): ...`.
- **Nunca adicionar `Co-Authored-By: Claude`** nem qualquer atribuição ao Claude em commits ou PRs.
- Só commitar/abrir PR quando o usuário pedir. Nunca commitar `.env`.
