# Entrada na sala, lobby e reconexão

Status: aprovada

## Descrição

Telas de entrada (home, criar, entrar), o lobby e todo o comportamento de conexão. Base de todas as outras telas.

## Comportamento

- **Home** (`/`): logo animado + "Criar sala" e "Entrar com código".
- **Criar**: campo de nome → `room:create` → lobby.
- **Entrar** (`/entrar` ou link `/sala/:code`): código (5 caixas, maiúsculas automáticas, colar funciona) validado com `GET /rooms/:code/exists` → nome → `room:join` → lobby. Pelo link, o código já vem preenchido.
- O último nome usado fica salvo e preenche o campo.
- **Lobby**: código gigante com botões "Copiar" e "Compartilhar" (Web Share API, fallback copiar link); lista de jogadores com avatar gerado, coroa no host, ponto online/offline; contador "3/15". Host vê as configurações (detalhadas na spec da rodada) e "Iniciar" (habilitado com 3+ conectados). Todos têm "Sair da sala" com confirmação.
- **Reconexão**: abrir o app com sessão salva vai direto ao lobby/fase atual; sem sessão, vai para a home.

## Estados

- Carregando sessão (splash curto) · conectado · reconectando (overlay translúcido com pulso, tela de trás congelada) · falhou (botão "Tentar de novo") · substituído por outra aba · sessão expirada.

## Textos de UI (rascunho, em `UI_MESSAGES`)

- Servidor acordando (primeira conexão passa de 3 s com internet): "O servidor estava em repouso e está acordando. Isso leva até 1 minuto."
- Reconectando: "Sinal perdido… tentando voltar para a sala"
- Outra aba: "Você abriu o jogo em outra aba." / botão "Jogar aqui"
- Sessão expirada: "Essa sala já era. Crie outra ou entre com um novo código."
- Iniciar desabilitado: "Chame mais {n} pessoa(s) para começar"

## Erros por ErrorCode

- ROOM_NOT_FOUND: "Não achamos essa sala. Confere o código?"
- ROUND_IN_PROGRESS: "A rodada já começou. Espere ela acabar e tente de novo."
- ROOM_FULL: "Sala lotada (15 jogadores)."
- NAME_TAKEN: "Já tem alguém com esse nome aqui. Escolha outro."
- INVALID_PAYLOAD: mensagem no próprio campo
- SERVER_FULL / INTERNAL: "Algo deu errado do nosso lado. Tenta de novo em instantes."
- RATE_LIMITED: "Calma! Muitas ações seguidas."
- PROTOCOL_MISMATCH: "Saiu uma versão nova do jogo." / botão "Recarregar"

## Animações (versão reduzida entre parênteses)

- Home: logo com glitch periódico, fundo vivo com holofote (fundo estático).
- Lobby: jogador entra com spring + flash do avatar (fade); sai com dissolve (fade); offline fica em escala de cinza com pulso lento (sem pulso).
- Código da sala: "embaralha" letras antes de fixar (aparece direto).
- Copiar: check animado + vibração curta.

## Casos de borda

- Link com código inválido → tela de entrar com o erro já mostrado.
- Sessão salva aponta para sala que não existe mais → limpa e volta para a home com aviso.
- Celular bloqueado por muito tempo e desbloqueado → reconecta sozinho enquanto a sala existir.
- Voltou com a rodada em andamento sem ter recebido carta → tela "Rodada em andamento — você entra na próxima".
- Host offline por mais de 60 s → coroa passa a outro com animação; o antigo host volta como jogador comum.
- Host vê botão "Remover" nos jogadores offline (com confirmação).

## Definition of done

- E2E: criar + 2 entrarem pelo link; um fecha a aba e reabre → volta ao lobby, aparece online para os outros.
- E2E: `setOffline` → overlay → volta sozinho.
- E2E: segunda aba → primeira mostra "Jogar aqui".
- Vitest: `roomStore.apply` ignora versão antiga; normalização do código; mensagem para cada ErrorCode.

## Entrega

- **Data:** 2026-12-13 · **Branch:** main · **Impacto:** funcionalidade principal
- **Changelog:** "Salas por código e reconexão automática"
- **Arquivos principais:** `src/realtime/*`, `src/store/*`, `src/hooks/*`, `src/features/{home,lobby,shell}/*`, `src/components/*`, `src/styles/theme.css`
- **Testes:** 75 Vitest + 5 Playwright (`e2e/room.spec.ts`)
- **Notas:**
  - "Sessão expirada" virou aviso (`notice`) separado do status da conexão, para não ser sobrescrito na reconexão anônima.
  - O app escuta `offline`/`online` do navegador: aviso imediato e reconexão assim que a rede volta (sem isso a queda levava ~40 s para aparecer).
  - Botão "Iniciar rodada" ainda mostra "em breve" — a rodada é o próximo módulo.
  - Rodadas em andamento mostram uma tela provisória ("você entra na próxima").
