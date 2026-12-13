import { ErrorCode, type Ack } from "@/protocol/errors";
import type { ClientToServerEvents } from "@/protocol/events";
import type { GameSocket } from "./socket";

export type ClientEvent = keyof ClientToServerEvents;
export type EventPayload<E extends ClientEvent> = Parameters<ClientToServerEvents[E]>[0];
export type EventResult<E extends ClientEvent> =
  Parameters<Parameters<ClientToServerEvents[E]>[1]>[0] extends Ack<infer T> ? T : never;

/**
 * Envia um evento e espera a resposta do servidor; sem resposta no prazo, devolve erro `INTERNAL`.
 */
export async function emitWithAck<E extends ClientEvent>(
  socket: GameSocket,
  event: E,
  payload: EventPayload<E>,
  timeoutMs = 5000,
): Promise<Ack<EventResult<E>>> {
  try {
    const emitter = socket.timeout(timeoutMs) as unknown as {
      emitWithAck(event: string, payload: unknown): Promise<Ack<EventResult<E>>>;
    };
    return await emitter.emitWithAck(event, payload);
  } catch {
    return { ok: false, code: ErrorCode.INTERNAL };
  }
}
