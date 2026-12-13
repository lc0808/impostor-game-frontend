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

Regras de cor:

- Cor só com significado. Fora dos três tons acima, a interface é neutra (`ink`, `muted`, `line`, superfícies); nada de cor decorativa por jogador.
- **Enquanto a rodada está em andamento, nada na tela pode variar por papel** (cor, brilho, borda, ícone, vibração, som): os jogadores estão lado a lado e o reflexo da tela no rosto entregaria o impostor. Vermelho e ciano de papel só aparecem a partir do chute final.

## Tipografia

- `font-display` (Unbounded): títulos, código da sala, botões (caixa alta, tracking largo).
- `font-sans` (Inter): texto corrido.
- `font-mono` (JetBrains Mono): números, contadores, timers.

## Componentes (`src/components`)

| Componente                     | Notas                                                                                                                                                                               |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ui/Button`                    | Variantes `primary`, `crew`, `ghost`, `danger`; tamanhos `sm`/`md`/`lg`; `block`; `loading` trava e mostra spinner. Mínimo 44 px de altura                                          |
| `ui/Input`                     | Rótulo + erro ligado por `aria-describedby`                                                                                                                                         |
| `ui/CodeInput`                 | 5 caixas sobre um input real (colar funciona); tons `neutral`/`ok`/`error`                                                                                                          |
| `ui/Modal`                     | Portal, Esc e clique fora fecham, `role="dialog"`                                                                                                                                   |
| `ui/Avatar`                    | Ficha redonda neutra com a inicial em Inter bold, centralizada pela altura da maiúscula (`text-box: trim-both cap alphabetic`) e proporcional ao tamanho (`cqw`); offline esmaecido |
| `ui/Badge`                     | Tons `acid`, `crew`, `impostor`, `muted`                                                                                                                                            |
| `fx/LiveBackground`            | Névoa animada, holofote no ponteiro, scanlines, grão, vinheta                                                                                                                       |
| `fx/GlitchText`                | Camadas vermelho/ciano via `::before/::after` (ocultas do leitor de tela)                                                                                                           |
| `fx/ScrambleText`              | Letras embaralhadas antes de fixar                                                                                                                                                  |
| `connection/ConnectionOverlay` | Faixa de reconectando/falhou                                                                                                                                                        |
| `connection/FullScreenMessage` | Outra aba, versão nova, carregando                                                                                                                                                  |

Classes utilitárias: `.panel` (vidro escuro), `.glitch`, `.grain`, `.scanlines`.

## Componentes do jogo (`src/features`)

- `SettingsPanel` — categorias em grade de ícones (radiogroup), seletor +/− de impostores limitado pelos online, tempo do chute em segmentos.
- `SecretCard` — carta "segure para ver": vira até 90° e a face nova volta de −90° a 0° (140 ms), terminando sem nenhum `transform` para o texto ficar nítido; sem `scale` nem tremido. O conteúdo só existe no DOM enquanto está pressionada (ponteiro ou espaço/Enter). Frente **idêntica** para impostor e tripulação (neutra, mesma vibração); só o texto muda. A palavra encolhe para caber no card (`lib/wordFit.ts`).
- `Countdown321` — blackout com 3-2-1 (500 ms por número) ao abrir o chute final; calculado do horário do servidor, não reaparece ao recarregar.
- `ImpostorReveal` — holofote cônico + avatar entrando com flash e nome em glitch.
- `RingTimer` — anel SVG a partir de `phaseEndsAt + clockOffset`; nos últimos 10 s vermelho, tremendo e com tique.
- `GuessTerminal` — campo de chute estilo terminal (`>` e `$` decorativos).
- `ResultPage` — palavra entrando com zoom/blur; confete ciano/ácido para tripulação, overlay "corrompido" + shake quando o impostor vence; `Scoreboard` em cascata.

## Som

`src/lib/sound.ts` sintetiza efeitos com Web Audio (sem arquivos): `start`, `flip`, `tick`, `reveal`, `win`, `lose`, `tap`. Mudo até o primeiro toque na tela; toggle persistido em `impostor:sound`.

## Animação

- Motion para entrada/saída e interação; CSS para efeitos contínuos.
- Só `transform`, `opacity` e `filter`.
- **Efeitos reduzidos** (`useReducedFx`): sistema com `prefers-reduced-motion` **ou** botão "Efeitos" do jogo. `html[data-fx="reduced"]` congela animações CSS e remove glitch; componentes com JS checam o hook (sem holofote, sem embaralhar).
- Testes desligam o Motion (`MotionGlobalConfig.skipAnimations`).
