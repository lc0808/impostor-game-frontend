import { Eye, Fingerprint } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { cn } from "@/lib/cn";
import { useReducedFx } from "@/lib/fx";
import { fitWordFontSize } from "@/lib/wordFit";
import { buzz } from "@/lib/haptics";
import { playSound } from "@/lib/sound";

interface SecretCardProps {
  role: "crew" | "impostor";
  word: string | null;
}

/**
 * Carta secreta: só mostra o conteúdo enquanto o jogador segura (dedo, mouse ou espaço).
 * Fora disso, o conteúdo nem existe na página — ninguém espia por cima do ombro.
 * A frente é idêntica para impostor e tripulação (cor, brilho, vibração): só o texto muda,
 * para o reflexo da tela no rosto não entregar ninguém.
 */
export function SecretCard({ role, word }: SecretCardProps) {
  const [holding, setHolding] = useState(false);
  const reduced = useReducedFx();
  const impostor = role === "impostor";

  /**
   * Vira a carta com som e vibração iguais para todos os papéis.
   */
  function reveal() {
    if (holding) return;
    setHolding(true);
    playSound("flip");
    buzz(15);
  }

  return (
    <button
      type="button"
      aria-label={UI_MESSAGES.ROUND.HOLD}
      aria-pressed={holding}
      onPointerDown={reveal}
      onPointerUp={() => setHolding(false)}
      onPointerLeave={() => setHolding(false)}
      onPointerCancel={() => setHolding(false)}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          reveal();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") setHolding(false);
      }}
      className="relative mx-auto block aspect-[3/4] w-full max-w-[19rem] touch-none select-none [perspective:900px]"
    >
      <div className="relative size-full">
        {holding ? (
          <motion.div
            key="front"
            data-testid="card-front"
            data-role={role}
            initial={reduced ? { opacity: 0 } : { rotateY: -90 }}
            animate={reduced ? { opacity: 1 } : { rotateY: 0 }}
            transition={{ duration: 0.14, ease: "easeOut" }}
            className="border-ink/25 @container absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-hidden rounded-[2rem] border-2 bg-[radial-gradient(circle_at_50%_30%,#221e38,#12101c_70%)] p-6 text-center shadow-[0_0_40px_#f4f1ff22]"
          >
            <div className="scanlines absolute inset-0 opacity-60" />
            <div className="relative flex flex-col items-center gap-3">
              <Eye className="text-muted size-6" aria-hidden />
              <span className="text-muted text-xs tracking-[0.3em] uppercase">
                {impostor ? UI_MESSAGES.ROUND.YOU_ARE : UI_MESSAGES.ROUND.YOUR_WORD}
              </span>
              <span
                data-testid="card-word"
                className="font-display text-ink leading-tight font-black [text-shadow:0_0_20px_#f4f1ff55]"
                style={{
                  fontSize: fitWordFontSize(
                    impostor ? UI_MESSAGES.ROUND.IMPOSTOR : (word ?? ""),
                    2.25,
                  ),
                }}
              >
                {impostor ? UI_MESSAGES.ROUND.IMPOSTOR : word}
              </span>
              <p className="text-ink/70 text-sm">
                {impostor ? UI_MESSAGES.ROUND.IMPOSTOR_HINT : UI_MESSAGES.ROUND.CREW_HINT}
              </p>
            </div>
          </motion.div>
        ) : (
          <CardBack />
        )}
      </div>
    </button>
  );
}

/**
 * Verso da carta: padrão hipnótico e a instrução de segurar.
 */
function CardBack() {
  return (
    <div
      className={cn(
        "border-line absolute inset-0 flex flex-col items-center justify-center gap-5 overflow-hidden rounded-[2rem] border-2 bg-[repeating-linear-gradient(45deg,#1b1830_0,#1b1830_12px,#15122a_12px,#15122a_24px)]",
      )}
    >
      <div className="bg-impostor/20 absolute -top-10 size-48 rounded-full blur-3xl" />
      <motion.div
        className="border-impostor/50 bg-void/70 relative flex size-24 items-center justify-center rounded-full border"
        animate={{ boxShadow: ["0 0 0 0 #ff2e6355", "0 0 0 18px #ff2e6300"] }}
        transition={{ duration: 1.8, repeat: Infinity }}
      >
        <Fingerprint className="text-impostor size-12" aria-hidden />
      </motion.div>
      <span className="font-display text-ink relative px-6 text-center text-sm font-bold tracking-wider uppercase">
        {UI_MESSAGES.ROUND.HOLD}
      </span>
    </div>
  );
}
