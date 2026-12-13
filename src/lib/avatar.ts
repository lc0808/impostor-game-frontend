export interface Avatar {
  hue: number;
  accentHue: number;
}

/**
 * Gera as cores fixas do avatar de um jogador a partir do id, para ele ser reconhecível em toda a partida.
 */
export function avatarFor(playerId: string): Avatar {
  let hash = 2166136261;
  for (const char of playerId) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  const unsigned = hash >>> 0;
  const hue = unsigned % 360;
  const shift = 30 + (Math.floor(unsigned / 360) % 41);
  return { hue, accentHue: (hue + shift) % 360 };
}
