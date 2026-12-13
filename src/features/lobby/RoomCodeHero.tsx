import { Check, Copy, Share2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { ScrambleText } from "@/components/fx/ScrambleText";
import { Button } from "@/components/ui/Button";
import { fillMessage, UI_MESSAGES } from "@/constants/uiMessages";
import { buzz } from "@/lib/haptics";
import { buildInviteLink } from "@/lib/roomCode";

/**
 * Código da sala em destaque, com copiar link e convite pelo compartilhamento do celular.
 */
export function RoomCodeHero({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const link = buildInviteLink(location.origin, code);
  const canShare = typeof navigator.share === "function";

  /**
   * Copia o link de convite e mostra a confirmação por alguns segundos.
   */
  async function copy() {
    await navigator.clipboard?.writeText(link);
    buzz();
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  /**
   * Abre o compartilhamento nativo com o texto do convite.
   */
  async function share() {
    await navigator
      .share({
        title: UI_MESSAGES.BRAND.NAME,
        text: fillMessage(UI_MESSAGES.LOBBY.SHARE_TEXT, { code }),
        url: link,
      })
      .catch(() => undefined);
  }

  return (
    <section className="panel relative flex flex-col items-center gap-4 overflow-hidden p-6 text-center">
      <div className="bg-impostor/25 pointer-events-none absolute inset-x-0 -top-24 mx-auto h-48 w-3/4 rounded-full blur-3xl" />
      <span className="text-muted text-xs font-semibold tracking-[0.3em] uppercase">
        {UI_MESSAGES.LOBBY.CODE_CAPTION}
      </span>
      <motion.p
        className="font-display text-ink @container w-full max-w-xs font-black [text-shadow:0_0_24px_#ff2e63,0_0_2px_#fff]"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 14 }}
      >
        <ScrambleText
          text={code}
          className="grid grid-cols-5 text-[min(4rem,15cqw)] leading-none"
          charClassName="flex justify-center"
        />
      </motion.p>
      <div className="flex w-full gap-2">
        <Button variant="ghost" size="sm" block onClick={copy}>
          {copied ? (
            <Check className="text-acid size-4" aria-hidden />
          ) : (
            <Copy className="size-4" aria-hidden />
          )}
          {copied ? UI_MESSAGES.LOBBY.COPIED : UI_MESSAGES.LOBBY.COPY}
        </Button>
        {canShare ? (
          <Button variant="crew" size="sm" block onClick={share}>
            <Share2 className="size-4" aria-hidden />
            {UI_MESSAGES.LOBBY.SHARE}
          </Button>
        ) : null}
      </div>
    </section>
  );
}
