import { useEffect, useState } from "react";
import { remainingMs } from "@/lib/time";
import { useRoomStore } from "@/store/roomStore";

/**
 * Re-renderiza no intervalo pedido devolvendo o horário atual.
 */
export function useNow(intervalMs = 250): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

/**
 * Milissegundos restantes até um prazo do servidor, já corrigidos pelo relógio da sala.
 */
export function useCountdown(endsAt: number | null): number {
  const now = useNow();
  const offset = useRoomStore((s) => s.clockOffset);
  return endsAt === null ? 0 : remainingMs(endsAt, offset, now);
}

/**
 * Tempo desde que o componente apareceu na tela.
 */
export function useElapsed(): number {
  const [start] = useState(() => Date.now());
  return useNow(1000) - start;
}
