/**
 * Milissegundos que faltam até um horário do servidor, corrigindo a diferença de relógio.
 */
export function remainingMs(endsAt: number, clockOffset: number, now: number): number {
  return Math.max(0, endsAt - (now + clockOffset));
}

/**
 * Formata uma duração como m:ss.
 */
export function formatClock(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
