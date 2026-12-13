const WIDTH_BUDGET_CQW = 110;

/**
 * Tamanho de fonte que faz a palavra caber na largura do container (`@container`):
 * nunca passa do máximo e encolhe conforme a maior palavra do texto.
 */
export function fitWordFontSize(text: string, maxRem: number): string {
  const longest = Math.max(1, ...text.split(/\s+/).map((part) => [...part].length));
  const fit = Math.round((WIDTH_BUDGET_CQW / longest) * 100) / 100;
  return `min(${maxRem}rem, ${fit}cqw)`;
}
