import type { ErrorCode } from "@/protocol/errors";

export const UI_MESSAGES = {
  BRAND: {
    NAME: "IMPOSTOR",
    TAGLINE: "Todo mundo sabe a palavra. Menos um.",
  },
  HOME: {
    CREATE: "Criar sala",
    JOIN: "Entrar com código",
    HOW_TO_TITLE: "Como funciona",
    HOW_TO_STEPS: [
      "Crie a sala e chame a galera pelo código.",
      "Todo mundo recebe a mesma palavra. O impostor recebe só IMPOSTOR.",
      "Conversem, blefem, acusem. O host encerra quando quiser.",
      "O impostor revelado tem uma chance de chutar a palavra.",
    ],
  },
  FORM: {
    NAME_LABEL: "Seu nome",
    NAME_PLACEHOLDER: "Como te chamam?",
    NAME_REQUIRED: "Digite um nome para entrar.",
    NAME_TOO_LONG: "Use no máximo 20 caracteres.",
    CODE_LABEL: "Código da sala",
    CODE_CHECKING: "Procurando a sala…",
    CODE_OK: "Sala encontrada",
    CREATE_SUBMIT: "Criar e entrar",
    JOIN_SUBMIT: "Entrar na sala",
    BACK: "Voltar",
    CREATE_TITLE: "Nova sala",
    JOIN_TITLE: "Entrar na sala",
  },
  LOBBY: {
    CODE_CAPTION: "Código da sala",
    COPY: "Copiar link",
    COPIED: "Link copiado!",
    SHARE: "Convidar",
    SHARE_TEXT: "Bora jogar Impostor? Entra na minha sala: {code}",
    PLAYERS_TITLE: "Jogadores",
    PLAYERS_COUNT: "{count}/{max}",
    YOU: "você",
    HOST: "Host",
    OFFLINE: "offline",
    START: "Iniciar rodada",
    NEED_MORE_ONE: "Chame mais 1 pessoa para começar",
    NEED_MORE_MANY: "Chame mais {n} pessoas para começar",
    WAITING_HOST: "Esperando {name} iniciar a rodada…",
    LEAVE: "Sair da sala",
    LEAVE_CONFIRM_TITLE: "Sair da sala?",
    LEAVE_CONFIRM_TEXT: "Você perde o lugar e precisa entrar de novo pelo código.",
    LEAVE_CONFIRM: "Sair",
    CANCEL: "Ficar",
    KICK: "Remover",
    KICK_CONFIRM_TITLE: "Remover {name}?",
    KICK_CONFIRM_TEXT: "A vaga e o nome ficam livres. Se voltar, terá que entrar de novo.",
    KICK_CONFIRM: "Remover",
    HOST_CHANGED: "{name} agora é o host.",
    ROUND_SOON: "As configurações da rodada chegam em breve.",
  },
  CONNECTION: {
    RECONNECTING: "Sinal perdido… tentando voltar para a sala",
    FAILED: "Não conseguimos reconectar.",
    RETRY: "Tentar de novo",
    REPLACED_TITLE: "Você abriu o jogo em outra aba.",
    REPLACED_TEXT: "Só uma aba por jogador pode ficar na sala.",
    REPLACED_ACTION: "Jogar aqui",
    EXPIRED: "Essa sala já era. Crie outra ou entre com um novo código.",
    OUTDATED_TITLE: "Saiu uma versão nova do jogo.",
    OUTDATED_ACTION: "Recarregar",
    LOADING: "Voltando para a sala…",
  },
  SETTINGS: {
    REDUCED_FX_ON: "Efeitos reduzidos",
    REDUCED_FX_OFF: "Efeitos completos",
  },
  ERRORS: {
    INVALID_PAYLOAD: "Confere os dados e tenta de novo.",
    ALREADY_IN_ROOM: "Você já está numa sala.",
    NOT_IN_ROOM: "Você não está mais nessa sala.",
    SERVER_FULL: "Algo deu errado do nosso lado. Tenta de novo em instantes.",
    ROOM_NOT_FOUND: "Não achamos essa sala. Confere o código?",
    ROUND_IN_PROGRESS: "A rodada já começou. Espere ela acabar e tente de novo.",
    ROOM_FULL: "Sala lotada (15 jogadores).",
    NAME_TAKEN: "Já tem alguém com esse nome aqui. Escolha outro.",
    NOT_HOST: "Só o host pode fazer isso.",
    PLAYER_NOT_FOUND: "Esse jogador não está mais na sala.",
    PLAYER_ONLINE: "Só dá para remover quem está offline.",
    CANNOT_KICK_SELF: "Você não pode remover a si mesmo.",
    SESSION_EXPIRED: "Essa sala já era. Crie outra ou entre com um novo código.",
    PROTOCOL_MISMATCH: "Saiu uma versão nova do jogo. Recarregue a página.",
    RATE_LIMITED: "Calma! Muitas ações seguidas.",
    INTERNAL: "Algo deu errado do nosso lado. Tenta de novo em instantes.",
  } satisfies Record<ErrorCode, string>,
} as const;

/**
 * Preenche os marcadores `{chave}` de um texto de UI.
 */
export function fillMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
