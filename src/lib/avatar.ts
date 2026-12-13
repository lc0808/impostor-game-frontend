export const AVATAR_SHAPES = ["blob", "diamond", "hex", "star", "drop", "ring"] as const;
export type AvatarShape = (typeof AVATAR_SHAPES)[number];

export interface Avatar {
  shape: AvatarShape;
  hue: number;
}

/**
 * Gera o avatar fixo de um jogador a partir do id, para ele ser reconhecível em toda a partida.
 */
export function avatarFor(playerId: string): Avatar {
  let hash = 2166136261;
  for (const char of playerId) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  const unsigned = hash >>> 0;
  return {
    shape: AVATAR_SHAPES[unsigned % AVATAR_SHAPES.length] ?? "blob",
    hue: Math.floor(unsigned / AVATAR_SHAPES.length) % 360,
  };
}
