/**
 * Vibra o celular brevemente quando o aparelho suporta.
 */
export function buzz(pattern: number | number[] = 12): void {
  navigator.vibrate?.(pattern);
}
