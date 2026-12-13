import { Play } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { fillMessage, UI_MESSAGES } from "@/constants/uiMessages";
import { playersNeededToStart } from "@/lib/lobby";
import type { RoomView } from "@/protocol/views";

/**
 * Rodapé do lobby: botão de iniciar para o host ou aviso de espera para os demais.
 */
export function HostPanel({ view }: { view: RoomView }) {
  const isHost = view.meId === view.hostId;
  const needed = playersNeededToStart(view);
  const host = view.players.find((p) => p.id === view.hostId);

  if (!isHost) {
    return (
      <p className="animate-flicker text-muted text-center text-sm" aria-live="polite">
        {fillMessage(UI_MESSAGES.LOBBY.WAITING_HOST, { name: host?.name ?? "" })}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        size="lg"
        block
        disabled={needed > 0}
        onClick={() => toast(UI_MESSAGES.LOBBY.ROUND_SOON)}
      >
        <Play className="size-5" aria-hidden />
        {UI_MESSAGES.LOBBY.START}
      </Button>
      {needed > 0 ? (
        <p className="text-muted text-center text-sm">
          {needed === 1
            ? UI_MESSAGES.LOBBY.NEED_MORE_ONE
            : fillMessage(UI_MESSAGES.LOBBY.NEED_MORE_MANY, { n: needed })}
        </p>
      ) : null}
    </div>
  );
}
