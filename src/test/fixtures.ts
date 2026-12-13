import type { PlayerView, RoomView, RoundView } from "@/protocol/views";

export const ANA = "00000000-0000-4000-8000-000000000001";
export const BIA = "00000000-0000-4000-8000-000000000002";
export const CAIO = "00000000-0000-4000-8000-000000000003";

/**
 * Cria um jogador de teste com valores padrão.
 */
export function player(overrides: Partial<PlayerView> & { id: string; name: string }): PlayerView {
  return { isHost: false, connection: "connected", status: "active", ...overrides };
}

/**
 * Cria uma sala no lobby com Ana (host), Bia e Caio, vista pela Ana.
 */
export function lobbyView(overrides: Partial<RoomView> = {}): RoomView {
  return {
    code: "ABCDE",
    phase: "LOBBY",
    hostId: ANA,
    meId: ANA,
    stateVersion: 3,
    serverNow: 1_000_000,
    settings: { impostorCount: 1, categoryId: "mixed", lastGuessSeconds: 60 },
    players: [
      player({ id: ANA, name: "Ana", isHost: true }),
      player({ id: BIA, name: "Bia" }),
      player({ id: CAIO, name: "Caio" }),
    ],
    round: null,
    scores: { [ANA]: 0, [BIA]: 0, [CAIO]: 0 },
    categories: [
      { id: "mixed", name: "Misturado" },
      { id: "food", name: "Comidas" },
      { id: "animals", name: "Animais" },
    ],
    ...overrides,
  };
}

/**
 * Cria a rodada vista por um jogador, com valores padrão de tripulação.
 */
export function roundView(overrides: Partial<RoundView> = {}): RoundView {
  return {
    number: 1,
    categoryId: "food",
    categoryName: "Comidas",
    myRole: "crew",
    secretWord: "Arroz",
    impostorCount: 1,
    impostors: null,
    phaseEndsAt: null,
    winner: null,
    ...overrides,
  };
}

/**
 * Sala em uma fase de jogo com a rodada informada.
 */
export function gameView(
  phase: RoomView["phase"],
  round: Partial<RoundView> = {},
  overrides: Partial<RoomView> = {},
): RoomView {
  return lobbyView({ phase, round: roundView(round), ...overrides });
}
