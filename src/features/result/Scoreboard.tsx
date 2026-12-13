import { Crown } from "lucide-react";
import { motion } from "motion/react";
import { Avatar } from "@/components/ui/Avatar";
import { fillMessage, UI_MESSAGES } from "@/constants/uiMessages";
import { cn } from "@/lib/cn";
import { sortScoreboard } from "@/lib/round";
import type { RoomView } from "@/protocol/views";

/**
 * Placar da sala, do maior para o menor, com entrada em cascata.
 */
export function Scoreboard({ view }: { view: RoomView }) {
  const rows = sortScoreboard(view);
  return (
    <section className="panel flex flex-col gap-3 p-5">
      <h2 className="font-display text-muted text-xs font-bold tracking-[0.3em] uppercase">
        {UI_MESSAGES.RESULT.SCOREBOARD}
      </h2>
      <ol className="flex flex-col gap-2">
        {rows.map((row, i) => (
          <motion.li
            key={row.id}
            data-testid="score-row"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.2 + i * 0.08 }}
            className={cn(
              "bg-void/40 flex items-center gap-3 rounded-2xl p-2 pr-4",
              row.id === view.meId && "border-crew/30 bg-crew/5 border",
            )}
          >
            <span className="text-muted w-5 text-center font-mono text-sm">{i + 1}</span>
            <Avatar playerId={row.id} name={row.name} className="size-9" />
            <span className="flex-1 truncate font-semibold">{row.name}</span>
            {i === 0 && row.points > 0 ? <Crown className="text-acid size-4" aria-hidden /> : null}
            <span className="text-acid font-mono font-bold">
              {fillMessage(UI_MESSAGES.RESULT.POINTS, { n: row.points })}
            </span>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
