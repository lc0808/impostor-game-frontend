import type { RoomView } from "@/protocol/views";

export interface ScoreRow {
  id: string;
  name: string;
  points: number;
}

export type Outcome = "won" | "lost" | "watched";

/**
 * Maior número de impostores permitido para quantos estão conectados (mesma regra do servidor).
 */
export function maxImpostors(connected: number): number {
  return Math.max(0, Math.floor((connected - 1) / 2));
}

/**
 * Opções de quantidade de impostores para o host, sempre com pelo menos 1.
 */
export function impostorOptions(view: RoomView): number[] {
  const connected = view.players.filter((p) => p.connection === "connected").length;
  const max = Math.max(1, maxImpostors(connected));
  return Array.from({ length: max }, (_, i) => i + 1);
}

/**
 * Placar da sala do maior para o menor, desempatando pelo nome.
 */
export function sortScoreboard(view: RoomView): ScoreRow[] {
  return view.players
    .map((p) => ({ id: p.id, name: p.name, points: view.scores[p.id] ?? 0 }))
    .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name, "pt-BR"));
}

/**
 * Se quem está vendo venceu, perdeu ou só assistiu à rodada.
 */
export function outcomeFor(view: RoomView): Outcome {
  const round = view.round;
  if (!round || round.myRole === "spectator") return "watched";
  const impostorsWon = round.winner === "impostors";
  return (round.myRole === "impostor") === impostorsWon ? "won" : "lost";
}
