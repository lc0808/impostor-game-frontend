import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { useNow } from "@/hooks/useCountdown";
import { BEAT_MS, countdownLeftMs } from "@/lib/countdown";
import { useReducedFx } from "@/lib/fx";
import { buzz } from "@/lib/haptics";
import { playSound } from "@/lib/sound";
import { useRoomStore } from "@/store/roomStore";

interface Countdown321Props {
  endsAt: number | null;
  totalSeconds: number;
}

/**
 * Contagem dramática 3-2-1 com blackout por cima da revelação dos impostores.
 */
export function Countdown321({ endsAt, totalSeconds }: Countdown321Props) {
  const now = useNow(100);
  const offset = useRoomStore((s) => s.clockOffset);
  const reduced = useReducedFx();
  const left = endsAt === null ? 0 : countdownLeftMs(endsAt, totalSeconds, offset, now);
  const digit = Math.ceil(left / BEAT_MS);
  const lastDigit = useRef(0);

  useEffect(() => {
    if (digit > 0 && digit !== lastDigit.current) {
      playSound(digit === 1 ? "reveal" : "tick");
      buzz(30);
    }
    lastDigit.current = digit;
  }, [digit]);

  return (
    <>
      {digit > 0 ? (
        <motion.div
          key="countdown"
          data-testid="countdown"
          role="status"
          aria-label={UI_MESSAGES.ROUND.COUNTDOWN_END}
          className="bg-void fixed inset-0 z-40 flex flex-col items-center justify-center gap-6"
        >
          <span className="text-muted text-xs tracking-[0.3em] uppercase">
            {UI_MESSAGES.ROUND.COUNTDOWN_END}
          </span>
          <motion.span
            key={digit}
            className="font-display text-impostor text-[9rem] leading-none font-black [text-shadow:0_0_60px_#ff2e63]"
            initial={reduced ? { opacity: 0 } : { scale: 2.4, opacity: 0, filter: "blur(10px)" }}
            animate={reduced ? { opacity: 1 } : { scale: 1, opacity: 1, filter: "blur(0px)" }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {digit}
          </motion.span>
        </motion.div>
      ) : null}
    </>
  );
}
