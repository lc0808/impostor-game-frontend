import { useEffect, useState } from "react";
import { useSessionStore } from "@/store/sessionStore";

export const WAKING_AFTER_MS = 3000;

export type FirstConnection = "done" | "waiting" | "waking";

/**
 * Situação da primeira conexão: `waking` quando ela demora com internet disponível, sinal de que o
 * servidor gratuito estava em repouso.
 */
export function useServerWaking(): FirstConnection {
  const pending = useSessionStore(
    (s) => !s.hasConnected && (s.status === "connecting" || s.status === "reconnecting"),
  );
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => setSlow(true), WAKING_AFTER_MS);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [pending]);

  if (!pending || !navigator.onLine) return "done";
  return slow ? "waking" : "waiting";
}
