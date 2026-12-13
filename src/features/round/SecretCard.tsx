import { Eye, Fingerprint } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { GlitchText } from "@/components/fx/GlitchText";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { cn } from "@/lib/cn";
import { useReducedFx } from "@/lib/fx";
import { buzz } from "@/lib/haptics";
import { playSound } from "@/lib/sound";

interface SecretCardProps {
  role: "crew" | "impostor";
  word: string | null;
}

/**
 * Carta secreta: só mostra o conteúdo enquanto o jogador segura (dedo, mouse ou espaço).
 * Fora disso, o conteúdo nem existe na página — ninguém espia por cima do ombro.
 */
export function SecretCard({ role, word }: SecretCardProps) {
  const [holding, setHolding] = useState(false);
  const reduced = useReducedFx();
  const impostor = role === "impostor";

  /**
   * Vira a carta com som e vibração (mais forte para o impostor).
   */
  function reveal() {
    if (holding) return;
    setHolding(true);
    playSound("flip");
    buzz(impostor ? [40, 30, 90] : 15);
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
      className="relative mx-auto block aspect-[3/4] w-full max-w-[19rem] touch-none select-none [perspective:1200px]"
    >
      <motion.div
        className="relative size-full [transform-style:preserve-3d]"
        animate={reduced ? undefined : { rotateY: holding ? 180 : 0, scale: holding ? 1.03 : 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
      >
        <CardBack hidden={holding && reduced} />
        {holding ? (
          <div
            data-testid="card-front"
            data-role={role}
            className={cn(
              "absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-hidden rounded-[2rem] border-2 p-6 text-center [backface-visibility:hidden]",
              !reduced && "[transform:rotateY(180deg)]",
              impostor
                ? "border-impostor bg-[radial-gradient(circle_at_50%_30%,#3a0716,#12101c_70%)] shadow-[var(--shadow-neon-red)]"
                : "border-crew bg-[radial-gradient(circle_at_50%_30%,#06303a,#12101c_70%)] shadow-[var(--shadow-neon-cyan)]",
            )}
          >
            <div className="scanlines absolute inset-0 opacity-60" />
            {impostor ? (
              <motion.div
                className="relative flex flex-col items-center gap-3"
                animate={reduced ? undefined : { x: [0, -3, 3, -2, 0] }}
                transition={{ duration: 0.4, repeat: Infinity, repeatDelay: 1.6 }}
              >
                <span className="text-muted text-xs tracking-[0.3em] uppercase">
                  {UI_MESSAGES.ROUND.YOU_ARE}
                </span>
                <GlitchText
                  text={UI_MESSAGES.ROUND.IMPOSTOR}
                  className="font-display text-impostor text-4xl font-black [text-shadow:0_0_30px_#ff2e63]"
                />
                <p className="text-ink/80 text-sm">{UI_MESSAGES.ROUND.IMPOSTOR_HINT}</p>
              </motion.div>
            ) : (
              <div className="relative flex flex-col items-center gap-3">
                <Eye className="text-crew size-6" aria-hidden />
                <span className="font-display text-ink text-4xl leading-tight font-black break-words [text-shadow:0_0_24px_#22e4ff]">
                  {word}
                </span>
                <p className="text-ink/70 text-sm">{UI_MESSAGES.ROUND.CREW_HINT}</p>
              </div>
            )}
          </div>
        ) : null}
      </motion.div>
    </button>
  );
}

/**
 * Verso da carta: padrão hipnótico e a instrução de segurar.
 */
function CardBack({ hidden }: { hidden: boolean }) {
  return (
    <div
      className={cn(
        "border-line absolute inset-0 flex flex-col items-center justify-center gap-5 overflow-hidden rounded-[2rem] border-2 bg-[repeating-linear-gradient(45deg,#1b1830_0,#1b1830_12px,#15122a_12px,#15122a_24px)] [backface-visibility:hidden]",
        hidden && "invisible",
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
