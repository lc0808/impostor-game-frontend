export const BEAT_MS = 500;
const COUNTDOWN_MS = BEAT_MS * 3;

/**
 * Quanto falta da contagem 3-2-1, medida a partir de quando o servidor abriu o chute final.
 * Quem recarrega a página depois disso não vê a contagem de novo.
 */
export function countdownLeftMs(
  endsAt: number,
  totalSeconds: number,
  clockOffset: number,
  now: number,
): number {
  const startedAt = endsAt - totalSeconds * 1000;
  const elapsed = now + clockOffset - startedAt;
  return Math.max(0, Math.min(COUNTDOWN_MS, COUNTDOWN_MS - elapsed));
}
