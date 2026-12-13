import { useEffect, useState } from "react";
import { isValidRoomCode } from "@/lib/roomCode";
import { socketUrl } from "@/realtime/socket";

export type RoomCheck = "idle" | "checking" | "ok" | "in-round" | "not-found" | "unknown";

/**
 * Confere no servidor se o código digitado é de uma sala que aceita jogadores agora.
 */
export function useRoomExists(code: string): RoomCheck {
  const [state, setState] = useState<{ code: string; result: RoomCheck } | null>(null);
  const valid = isValidRoomCode(code);

  useEffect(() => {
    if (!valid) return;
    const controller = new AbortController();
    fetch(`${socketUrl()}/rooms/${code}/exists`, { signal: controller.signal })
      .then((res) => res.json() as Promise<{ exists: boolean; joinable: boolean }>)
      .then(({ exists, joinable }) =>
        setState({ code, result: !exists ? "not-found" : joinable ? "ok" : "in-round" }),
      )
      .catch(() => {
        if (!controller.signal.aborted) setState({ code, result: "unknown" });
      });
    return () => controller.abort();
  }, [code, valid]);

  if (!valid) return "idle";
  return state?.code === code ? state.result : "checking";
}
