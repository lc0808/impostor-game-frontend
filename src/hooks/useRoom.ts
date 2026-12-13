import { findMe } from "@/lib/lobby";
import type { PlayerView, RoomView } from "@/protocol/views";
import { useRoomStore } from "@/store/roomStore";

/**
 * Estado atual da sala, vindo sempre do último snapshot do servidor.
 */
export function useRoom(): RoomView | null {
  return useRoomStore((s) => s.view);
}

/**
 * O jogador que está usando este aparelho.
 */
export function useMe(): PlayerView | null {
  const view = useRoom();
  return view ? (findMe(view) ?? null) : null;
}
