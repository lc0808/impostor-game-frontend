import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from "@/protocol/limits";

const VALID = new RegExp(`^[${ROOM_CODE_ALPHABET}]{${ROOM_CODE_LENGTH}}$`);

/**
 * Converte o que foi digitado ou colado no formato do código da sala.
 */
export function normalizeRoomCode(raw: string): string {
  return [...raw.toUpperCase()]
    .filter((c) => ROOM_CODE_ALPHABET.includes(c))
    .join("")
    .slice(0, ROOM_CODE_LENGTH);
}

/**
 * Indica se o código já está completo e no formato aceito pelo servidor.
 */
export function isValidRoomCode(code: string): boolean {
  return VALID.test(code);
}

/**
 * Monta o link que leva direto à tela de entrada da sala.
 */
export function buildInviteLink(origin: string, code: string): string {
  return `${origin}/sala/${code}`;
}
