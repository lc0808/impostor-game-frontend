import { UI_MESSAGES } from "@/constants/uiMessages";
import type { ErrorCode } from "@/protocol/errors";

/**
 * Texto para o usuário correspondente ao código de erro do servidor.
 */
export function errorMessage(code: ErrorCode): string {
  return UI_MESSAGES.ERRORS[code];
}
