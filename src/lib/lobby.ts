import { MIN_PLAYERS_TO_START } from "@/protocol/limits";
import type { PlayerView, RoomView } from "@/protocol/views";

/**
 * Quantas pessoas conectadas ainda faltam para o host poder iniciar.
 */
export function playersNeededToStart(view: RoomView): number {
  const connected = view.players.filter((p) => p.connection === "connected").length;
  return Math.max(0, MIN_PLAYERS_TO_START - connected);
}

/**
 * Indica se quem está vendo pode remover o jogador: só o host, só offline, nunca a si mesmo.
 */
export function canKick(view: RoomView, target: PlayerView): boolean {
  return (
    view.meId === view.hostId && target.id !== view.meId && target.connection === "disconnected"
  );
}

/**
 * Encontra o jogador que está vendo a sala.
 */
export function findMe(view: RoomView): PlayerView | undefined {
  return view.players.find((p) => p.id === view.meId);
}
