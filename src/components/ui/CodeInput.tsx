import { motion } from "motion/react";
import { useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { normalizeRoomCode } from "@/lib/roomCode";
import { ROOM_CODE_LENGTH } from "@/protocol/limits";

interface CodeInputProps {
  value: string;
  onChange(code: string): void;
  label: string;
  tone?: "neutral" | "ok" | "error";
  autoFocus?: boolean;
}

/**
 * Campo do código da sala em caixas separadas; aceita digitar ou colar em qualquer formato.
 */
export function CodeInput({ value, onChange, label, tone = "neutral", autoFocus }: CodeInputProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const chars = Array.from({ length: ROOM_CODE_LENGTH }, (_, i) => value[i] ?? "");

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-muted text-xs font-semibold tracking-[0.2em] uppercase">
        {label}
      </label>
      <div className="relative" onClick={() => inputRef.current?.focus()}>
        <input
          ref={inputRef}
          id={id}
          value={value}
          autoFocus={autoFocus}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          inputMode="text"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => onChange(normalizeRoomCode(e.target.value))}
          className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
        />
        <div className="grid grid-cols-5 gap-2" aria-hidden>
          {chars.map((char, i) => {
            const active = focused && i === Math.min(value.length, ROOM_CODE_LENGTH - 1);
            return (
              <motion.div
                key={i}
                data-testid="code-box"
                animate={char ? { scale: [1.15, 1], rotateX: [40, 0] } : { scale: 1 }}
                transition={{ duration: 0.25 }}
                className={cn(
                  "bg-void/70 font-display flex aspect-[4/5] items-center justify-center rounded-2xl border text-3xl font-bold transition-colors sm:text-4xl",
                  "border-line text-ink",
                  active && "border-crew shadow-[var(--shadow-neon-cyan)]",
                  tone === "ok" && char && "border-acid/70 text-acid",
                  tone === "error" && "border-impostor text-impostor",
                )}
              >
                {char}
                {active && !char ? <span className="animate-blink bg-crew h-8 w-0.5" /> : null}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
