import { Flag, Hourglass, Timer } from "lucide-react";
import { useState } from "react";
import { FullScreenMessage } from "@/components/connection/FullScreenMessage";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { fillMessage, UI_MESSAGES } from "@/constants/uiMessages";
import { useAction } from "@/hooks/useAction";
import { useElapsed } from "@/hooks/useCountdown";
import { formatClock } from "@/lib/time";
import type { RoomView } from "@/protocol/views";
import { ConfirmModal } from "../lobby/ConfirmModal";
import { GameHeader } from "../shell/GameHeader";
import { SecretCard } from "./SecretCard";

/**
 * Rodada em andamento: carta secreta de cada um, quem está jogando e o botão do host para encerrar.
 */
export function RoundPage({ view }: { view: RoomView }) {
  const round = view.round;
  const isHost = view.meId === view.hostId;
  const [confirm, setConfirm] = useState(false);
  const end = useAction("round:end");
  const elapsed = useElapsed();

  if (!round) return null;

  if (round.myRole === "spectator") {
    return (
      <FullScreenMessage
        icon={<Hourglass className="text-crew size-12 animate-pulse" aria-hidden />}
        title={UI_MESSAGES.ROUND.SPECTATOR_TITLE}
        text={UI_MESSAGES.ROUND.SPECTATOR_TEXT}
      />
    );
  }

  const players = view.players.filter((p) => p.status === "active");

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 pt-6 pb-8">
      <GameHeader view={view} />

      <div className="flex flex-col items-center gap-2 text-center">
        <span className="text-muted text-xs tracking-[0.3em] uppercase">
          {UI_MESSAGES.ROUND.CATEGORY}
        </span>
        <span className="font-display text-acid text-2xl font-black [text-shadow:0_0_20px_#c6ff3d66]">
          {round.categoryName}
        </span>
        <span className="text-muted text-xs">
          {round.impostorCount === 1
            ? UI_MESSAGES.ROUND.IMPOSTOR_COUNT_ONE
            : fillMessage(UI_MESSAGES.ROUND.IMPOSTOR_COUNT_MANY, { n: round.impostorCount })}
        </span>
      </div>

      <SecretCard role={round.myRole} word={round.secretWord} />

      <p className="text-muted flex items-center justify-center gap-2 font-mono text-xs">
        <Timer className="size-3.5" aria-hidden />
        {fillMessage(UI_MESSAGES.ROUND.ELAPSED, { time: formatClock(elapsed) })}
      </p>

      <section className="flex flex-col gap-2">
        <span className="text-muted text-center text-xs tracking-[0.3em] uppercase">
          {UI_MESSAGES.ROUND.PLAYERS}
        </span>
        <ul className="flex flex-wrap justify-center gap-3">
          {players.map((p) => (
            <li key={p.id} className="flex w-14 flex-col items-center gap-1">
              <Avatar
                playerId={p.id}
                name={p.name}
                offline={p.connection === "disconnected"}
                className="size-10"
              />
              <span className="text-muted w-full truncate text-center text-[11px]">{p.name}</span>
              {p.isHost ? <Badge tone="acid">{UI_MESSAGES.LOBBY.HOST}</Badge> : null}
            </li>
          ))}
        </ul>
      </section>

      {isHost ? (
        <div className="mt-auto">
          <Button size="lg" variant="danger" block onClick={() => setConfirm(true)}>
            <Flag className="size-5" aria-hidden />
            {UI_MESSAGES.ROUND.END}
          </Button>
        </div>
      ) : null}

      <ConfirmModal
        open={confirm}
        title={UI_MESSAGES.ROUND.END_CONFIRM_TITLE}
        text={UI_MESSAGES.ROUND.END_CONFIRM_TEXT}
        confirmLabel={UI_MESSAGES.ROUND.END_CONFIRM}
        cancelLabel={UI_MESSAGES.ROUND.CANCEL}
        loading={end.pending}
        onConfirm={async () => {
          await end.run({});
          setConfirm(false);
        }}
        onClose={() => setConfirm(false)}
      />
    </main>
  );
}
