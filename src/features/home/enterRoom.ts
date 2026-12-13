import type { JoinResult } from "@/protocol/views";
import { useRoomStore } from "@/store/roomStore";
import { useSessionStore } from "@/store/sessionStore";

/**
 * Guarda a sessão recebida ao criar/entrar e já exibe o snapshot devolvido no ack.
 */
export function enterRoom(result: JoinResult, name: string): void {
  useSessionStore.getState().setSession(result, name);
  useRoomStore.getState().applySnapshot(result.snapshot);
}
