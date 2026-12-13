import confetti from "canvas-confetti";
import { Check, Home, RotateCcw, X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { GlitchText } from "@/components/fx/GlitchText";
import { Button } from "@/components/ui/Button";
import { fillMessage, UI_MESSAGES } from "@/constants/uiMessages";
import { useAction } from "@/hooks/useAction";
import { cn } from "@/lib/cn";
import { useReducedFx } from "@/lib/fx";
import { buzz } from "@/lib/haptics";
import { outcomeFor } from "@/lib/round";
import { fitWordFontSize } from "@/lib/wordFit";
import { playSound } from "@/lib/sound";
import type { RoomView } from "@/protocol/views";
import { GameHeader } from "../shell/GameHeader";
import { Scoreboard } from "./Scoreboard";

/**
 * Resultado da rodada: palavra revelada, chutes, vencedor com efeito e placar.
 */
export function ResultPage({ view }: { view: RoomView }) {
  const round = view.round;
  const isHost = view.meId === view.hostId;
  const reduced = useReducedFx();
  const next = useAction("round:start");
  const lobby = useAction("room:backToLobby");
  const impostorsWon = round?.winner === "impostors";
  const host = view.players.find((p) => p.id === view.hostId);

  useCelebration(view, impostorsWon, reduced);

  if (!round) return null;

  return (
    <motion.main
      className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 pt-6 pb-8"
      animate={impostorsWon && !reduced ? { x: [0, -10, 10, -6, 6, 0] } : undefined}
      transition={{ duration: 0.5, delay: 0.6 }}
    >
      {impostorsWon && !reduced ? <CorruptedOverlay /> : null}
      <GameHeader view={view} />

      <section className="@container flex flex-col items-center gap-2 text-center">
        <span className="text-muted text-xs tracking-[0.3em] uppercase">
          {UI_MESSAGES.RESULT.WORD_WAS}
        </span>
        <motion.span
          className="font-display text-ink leading-tight font-black [text-shadow:0_0_30px_#22e4ff]"
          style={{ fontSize: fitWordFontSize(round.secretWord ?? "", 3) }}
          initial={{ scale: 2.2, opacity: 0, filter: "blur(12px)" }}
          animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
          transition={{ type: "spring", stiffness: 160, damping: 16 }}
        >
          {round.secretWord}
        </motion.span>
        <span className="text-acid text-sm">{round.categoryName}</span>
      </section>

      <motion.div
        role="status"
        className={cn(
          "rounded-3xl border-2 p-4 text-center",
          impostorsWon
            ? "border-impostor bg-impostor/15 shadow-[var(--shadow-neon-red)]"
            : "border-crew bg-crew/10 shadow-[var(--shadow-neon-cyan)]",
        )}
        initial={{ opacity: 0, y: 20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.5, type: "spring" }}
      >
        <GlitchText
          as="p"
          text={impostorsWon ? UI_MESSAGES.RESULT.IMPOSTORS_WON : UI_MESSAGES.RESULT.CREW_WON}
          className={cn(
            "font-display text-xl font-black",
            impostorsWon ? "text-impostor" : "text-crew",
          )}
        />
        {outcomeFor(view) !== "watched" ? (
          <p className="text-ink/80 mt-1 text-sm">
            {outcomeFor(view) === "won" ? UI_MESSAGES.RESULT.YOU_WON : UI_MESSAGES.RESULT.YOU_LOST}
          </p>
        ) : null}
      </motion.div>

      <ul className="flex flex-col gap-2">
        {(round.impostors ?? []).map((imp) => (
          <li key={imp.id} className="panel flex items-center gap-3 px-4 py-3">
            {imp.correct ? (
              <Check className="text-impostor size-5 shrink-0" aria-hidden />
            ) : (
              <X className="text-muted size-5 shrink-0" aria-hidden />
            )}
            <div className="flex min-w-0 flex-col">
              <span className="text-muted text-xs">
                {fillMessage(UI_MESSAGES.RESULT.GUESS_OF, { name: imp.name })}
              </span>
              <span
                className={cn("truncate font-mono", imp.correct ? "text-impostor" : "text-ink")}
              >
                {imp.guess ?? UI_MESSAGES.RESULT.NO_GUESS}
              </span>
            </div>
          </li>
        ))}
      </ul>

      <Scoreboard view={view} />

      {isHost ? (
        <div className="mt-auto flex flex-col gap-2">
          <Button size="lg" block loading={next.pending} onClick={() => void next.run({})}>
            <RotateCcw className="size-5" aria-hidden />
            {UI_MESSAGES.RESULT.NEXT_ROUND}
          </Button>
          <Button variant="ghost" block loading={lobby.pending} onClick={() => void lobby.run({})}>
            <Home className="size-4" aria-hidden />
            {UI_MESSAGES.RESULT.BACK_TO_LOBBY}
          </Button>
        </div>
      ) : (
        <p className="text-muted animate-flicker mt-auto text-center text-sm">
          {fillMessage(UI_MESSAGES.RESULT.WAITING_HOST, { name: host?.name ?? "" })}
        </p>
      )}
    </motion.main>
  );
}

/**
 * Som, vibração e confete ao abrir o resultado (uma vez por rodada).
 */
function useCelebration(view: RoomView, impostorsWon: boolean, reduced: boolean) {
  const roundNumber = view.round?.number;
  const outcome = outcomeFor(view);
  useEffect(() => {
    if (roundNumber === undefined) return;
    playSound(outcome === "lost" ? "lose" : "win");
    if (impostorsWon) buzz([80, 40, 160]);
    if (impostorsWon || reduced) return;
    const colors = ["#22e4ff", "#c6ff3d", "#f4f1ff"];
    void confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.35 },
      colors,
      disableForReducedMotion: true,
    });
    const id = setTimeout(
      () => void confetti({ particleCount: 80, spread: 120, origin: { y: 0.5 }, colors }),
      350,
    );
    return () => clearTimeout(id);
  }, [roundNumber, outcome, impostorsWon, reduced]);
}

/**
 * Tela "corrompida" vermelha quando o impostor rouba a vitória.
 */
function CorruptedOverlay() {
  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-30 mix-blend-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 0.9, 0.2, 0.7, 0] }}
      transition={{ duration: 1.6, times: [0, 0.1, 0.3, 0.45, 1] }}
      aria-hidden
    >
      <div className="bg-impostor/40 absolute inset-0" />
      <div className="scanlines absolute inset-0 opacity-100" />
      <div className="absolute inset-x-0 top-1/3 h-6 translate-x-4 bg-[#22e4ff55]" />
      <div className="bg-impostor/70 absolute inset-x-0 top-1/2 h-10 -translate-x-6" />
    </motion.div>
  );
}
