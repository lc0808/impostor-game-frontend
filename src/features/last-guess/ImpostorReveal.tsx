import { Check, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { GlitchText } from "@/components/fx/GlitchText";
import { Avatar } from "@/components/ui/Avatar";
import { UI_MESSAGES } from "@/constants/uiMessages";
import type { ImpostorView } from "@/protocol/views";

/**
 * Holofote sobre o(s) impostor(es) revelado(s), com o status do chute de cada um.
 */
export function ImpostorReveal({ impostors }: { impostors: ImpostorView[] }) {
  return (
    <section className="relative flex flex-col items-center gap-4 pt-2 text-center">
      <motion.div
        className="pointer-events-none absolute -top-24 h-72 w-64 bg-[conic-gradient(from_180deg_at_50%_0%,transparent_160deg,#fff2_180deg,transparent_200deg)] blur-md"
        initial={{ opacity: 0, rotate: -25 }}
        animate={{ opacity: 1, rotate: 0 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        aria-hidden
      />
      <span className="text-muted relative text-xs tracking-[0.3em] uppercase">
        {impostors.length > 1
          ? UI_MESSAGES.LAST_GUESS.REVEAL_MANY
          : UI_MESSAGES.LAST_GUESS.REVEAL_ONE}
      </span>
      <ul className="relative flex flex-wrap justify-center gap-6">
        {impostors.map((imp, i) => (
          <motion.li
            key={imp.id}
            className="flex flex-col items-center gap-2"
            initial={{ opacity: 0, scale: 0.4, filter: "brightness(4) blur(6px)" }}
            animate={{ opacity: 1, scale: 1, filter: "brightness(1) blur(0px)" }}
            transition={{ delay: 0.5 + i * 0.25, type: "spring", stiffness: 180, damping: 14 }}
          >
            <Avatar playerId={imp.id} name={imp.name} className="size-20" />
            <GlitchText
              text={imp.name}
              className="font-display text-impostor text-2xl font-black [text-shadow:0_0_24px_#ff2e63]"
            />
            <span className="text-muted flex items-center gap-1 text-xs">
              {imp.guessed ? (
                <>
                  <Check className="text-acid size-3.5" aria-hidden />
                  {UI_MESSAGES.LAST_GUESS.GUESSED}
                </>
              ) : (
                <>
                  <Loader2 className="size-3.5 animate-spin" aria-hidden />
                  {UI_MESSAGES.LAST_GUESS.THINKING}
                </>
              )}
            </span>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
