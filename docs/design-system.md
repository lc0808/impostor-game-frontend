# Design System — Neon Noir / Interrogatório

Tokens em `src/styles/theme.css` (`@theme` do Tailwind 4). Nunca usar hex solto em componente.

## Cores

| Token                   | Valor                 | Uso                                                |
| ----------------------- | --------------------- | -------------------------------------------------- |
| `void`                  | `#07060b`             | Fundo da página                                    |
| `surface` / `surface-2` | `#12101c` / `#1b1830` | Painéis, botões fantasmas                          |
| `line`                  | `#2c2846`             | Bordas                                             |
| `impostor`              | `#ff2e63`             | Ação principal, impostor, perigo                   |
| `crew`                  | `#22e4ff`             | Tripulação, ação secundária, foco de campo, "você" |
| `acid`                  | `#c6ff3d`             | Destaques: host, online, sucesso, foco de teclado  |
| `ink` / `muted`         | `#f4f1ff` / `#a49fbf` | Texto principal / secundário                       |

Sombras: `--shadow-neon-red`, `--shadow-neon-cyan`.

## Tipografia

- `font-display` (Unbounded): títulos, código da sala, botões (caixa alta, tracking largo).
- `font-sans` (Inter): texto corrido.
- `font-mono` (JetBrains Mono): números, contadores, timers.

## Componentes (`src/components`)

| Componente                     | Notas                                                                                                                                      |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `ui/Button`                    | Variantes `primary`, `crew`, `ghost`, `danger`; tamanhos `sm`/`md`/`lg`; `block`; `loading` trava e mostra spinner. Mínimo 44 px de altura |
| `ui/Input`                     | Rótulo + erro ligado por `aria-describedby`                                                                                                |
| `ui/CodeInput`                 | 5 caixas sobre um input real (colar funciona); tons `neutral`/`ok`/`error`                                                                 |
| `ui/Modal`                     | Portal, Esc e clique fora fecham, `role="dialog"`                                                                                          |
| `ui/Avatar`                    | Forma + cor derivadas do `playerId` (`lib/avatar.ts`); offline em cinza                                                                    |
| `ui/Badge`                     | Tons `acid`, `crew`, `impostor`, `muted`                                                                                                   |
| `fx/LiveBackground`            | Névoa animada, holofote no ponteiro, scanlines, grão, vinheta                                                                              |
| `fx/GlitchText`                | Camadas vermelho/ciano via `::before/::after` (ocultas do leitor de tela)                                                                  |
| `fx/ScrambleText`              | Letras embaralhadas antes de fixar                                                                                                         |
| `connection/ConnectionOverlay` | Faixa de reconectando/falhou                                                                                                               |
| `connection/FullScreenMessage` | Outra aba, versão nova, carregando                                                                                                         |

Classes utilitárias: `.panel` (vidro escuro), `.glitch`, `.grain`, `.scanlines`.

## Animação

- Motion para entrada/saída e interação; CSS para efeitos contínuos.
- Só `transform`, `opacity` e `filter`.
- **Efeitos reduzidos** (`useReducedFx`): sistema com `prefers-reduced-motion` **ou** botão "Efeitos" do jogo. `html[data-fx="reduced"]` congela animações CSS e remove glitch; componentes com JS checam o hook (sem holofote, sem embaralhar).
- Testes desligam o Motion (`MotionGlobalConfig.skipAnimations`).
