import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { useCountdown } from "@/hooks/useCountdown";
import { cn } from "@/lib/cn";
import { useReducedFx } from "@/lib/fx";
import { playSound } from "@/lib/sound";

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const DANGER_MS = 10_000;

interface RingTimerProps {
  endsAt: number | null;
  totalSeconds: number;
}

/**
 * Timer em anel que esvazia até o prazo do servidor; nos últimos 10 s fica vermelho, treme e faz tique.
 */
export function RingTimer({ endsAt, totalSeconds }: RingTimerProps) {
  const remaining = useCountdown(endsAt);
  const reduced = useReducedFx();
  const seconds = Math.ceil(remaining / 1000);
  const danger = remaining > 0 && remaining <= DANGER_MS;
  const progress = Math.min(1, remaining / (totalSeconds * 1000));
  const lastTick = useRef(seconds);

  useEffect(() => {
    if (danger && seconds !== lastTick.current) playSound("tick");
    lastTick.current = seconds;
  }, [danger, seconds]);

  return (
    <motion.div
      className="relative size-32"
      role="timer"
      aria-live="off"
      aria-label={`${seconds} segundos`}
      animate={danger && !reduced ? { x: [0, -2, 2, -1, 0] } : { x: 0 }}
      transition={{ duration: 0.3, repeat: danger && !reduced ? Infinity : 0 }}
    >
      <svg viewBox="0 0 120 120" className="size-full -rotate-90">
        <circle cx="60" cy="60" r={RADIUS} fill="none" stroke="#2c2846" strokeWidth="8" />
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          fill="none"
          stroke={danger ? "#ff2e63" : "#22e4ff"}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
          style={{
            transition: "stroke-dashoffset 0.25s linear, stroke 0.3s",
            filter: `drop-shadow(0 0 8px ${danger ? "#ff2e63" : "#22e4ff"})`,
          }}
        />
      </svg>
      <span
        className={cn(
          "absolute inset-0 flex items-center justify-center font-mono text-4xl font-bold",
          danger ? "text-impostor" : "text-ink",
        )}
      >
        {seconds}
      </span>
    </motion.div>
  );
}
