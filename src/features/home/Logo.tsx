import { GlitchText } from "@/components/fx/GlitchText";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { cn } from "@/lib/cn";

/**
 * Marca do jogo (nome provisório) com glitch.
 */
export function Logo({ size = "lg" }: { size?: "lg" | "sm" }) {
  return (
    <GlitchText
      as={size === "lg" ? "h1" : "span"}
      text={UI_MESSAGES.BRAND.NAME}
      className={cn(
        "font-display text-ink font-black tracking-tight [text-shadow:0_0_30px_#ff2e6388]",
        size === "lg" ? "text-5xl sm:text-7xl" : "text-2xl",
      )}
    />
  );
}
