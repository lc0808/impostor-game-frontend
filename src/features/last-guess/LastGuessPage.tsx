import { SkipForward } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/Button";
import { fillMessage, UI_MESSAGES } from "@/constants/uiMessages";
import { useAction } from "@/hooks/useAction";
import { fitWordFontSize } from "@/lib/wordFit";
import type { RoomView } from "@/protocol/views";
import { GameHeader } from "../shell/GameHeader";
import { Countdown321 } from "./Countdown321";
import { GuessTerminal } from "./GuessTerminal";
import { ImpostorReveal } from "./ImpostorReveal";
import { RingTimer } from "./RingTimer";

/**
 * Chute final: impostores revelados, o campo de chute para eles e a espera tensa para os demais.
 */
export function LastGuessPage({ view }: { view: RoomView }) {
  const round = view.round;
  const isHost = view.meId === view.hostId;
  const skip = useAction("round:skipGuess");
  if (!round) return null;

  const impostors = round.impostors ?? [];
  const me = impostors.find((i) => i.id === view.meId);
  const pending = impostors.filter((i) => !i.guessed);
  const offlinePending = pending.find(
    (i) => view.players.find((p) => p.id === i.id)?.connection === "disconnected",
  );

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-6 px-5 pt-6 pb-8">
      <Countdown321 endsAt={round.phaseEndsAt} totalSeconds={view.settings.lastGuessSeconds} />
      <GameHeader view={view} />
      <ImpostorReveal impostors={impostors} />

      <div className="flex justify-center">
        <RingTimer endsAt={round.phaseEndsAt} totalSeconds={view.settings.lastGuessSeconds} />
      </div>

      {me && !me.guessed ? <GuessTerminal /> : null}

      {me?.guessed ? (
        <p className="text-acid text-center font-semibold" aria-live="polite">
          {UI_MESSAGES.LAST_GUESS.SENT}
        </p>
      ) : null}

      {!me ? (
        <motion.div
          className="panel @container flex flex-col items-center gap-3 p-5 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
        >
          {round.secretWord ? (
            <>
              <span className="text-muted text-xs tracking-[0.3em] uppercase">
                {UI_MESSAGES.LAST_GUESS.YOUR_WORD}
              </span>
              <span
                className="font-display text-crew font-black [text-shadow:0_0_20px_#22e4ff]"
                style={{ fontSize: fitWordFontSize(round.secretWord, 1.875) }}
              >
                {round.secretWord}
              </span>
            </>
          ) : null}
          <p className="text-muted animate-flicker text-sm" aria-live="polite">
            {offlinePending
              ? fillMessage(UI_MESSAGES.LAST_GUESS.WAITING_OFFLINE, { name: offlinePending.name })
              : UI_MESSAGES.LAST_GUESS.WAITING}
          </p>
        </motion.div>
      ) : null}

      {isHost ? (
        <div className="mt-auto">
          <Button variant="ghost" block loading={skip.pending} onClick={() => void skip.run({})}>
            <SkipForward className="size-4" aria-hidden />
            {UI_MESSAGES.LAST_GUESS.SKIP}
          </Button>
        </div>
      ) : null}
    </main>
  );
}
