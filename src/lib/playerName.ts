import { UI_MESSAGES } from "@/constants/uiMessages";
import { PLAYER_NAME_MAX } from "@/protocol/limits";

export type NameValidation = { ok: true; name: string } | { ok: false; message: string };

/**
 * Limpa o nome digitado e diz se ele pode ser enviado, com a mensagem do campo quando não puder.
 */
export function validatePlayerName(raw: string): NameValidation {
  const name = raw.trim().replace(/\s+/g, " ");
  if (!name) return { ok: false, message: UI_MESSAGES.FORM.NAME_REQUIRED };
  if (name.length > PLAYER_NAME_MAX) return { ok: false, message: UI_MESSAGES.FORM.NAME_TOO_LONG };
  return { ok: true, name };
}
