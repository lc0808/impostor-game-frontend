import { useCallback, useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/lib/errors";
import type { Ack } from "@/protocol/errors";
import {
  emitWithAck,
  type ClientEvent,
  type EventPayload,
  type EventResult,
} from "@/realtime/emit";
import { getConnection } from "@/realtime/instance";

/**
 * Envia uma ação ao servidor travando o botão até a resposta; erros viram toast, salvo `silent`.
 */
export function useAction<E extends ClientEvent>(event: E, options: { silent?: boolean } = {}) {
  const [pending, setPending] = useState(false);
  const silent = options.silent ?? false;

  const run = useCallback(
    async (payload: EventPayload<E>): Promise<Ack<EventResult<E>>> => {
      setPending(true);
      try {
        const res = await emitWithAck(getConnection().socket, event, payload);
        if (!res.ok && !silent) toast.error(errorMessage(res.code));
        return res;
      } finally {
        setPending(false);
      }
    },
    [event, silent],
  );

  return { run, pending };
}
