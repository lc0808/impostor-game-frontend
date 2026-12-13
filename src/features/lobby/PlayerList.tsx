import { Crown, UserX } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { fillMessage, UI_MESSAGES } from "@/constants/uiMessages";
import { cn } from "@/lib/cn";
import { canKick } from "@/lib/lobby";
import type { PlayerView, RoomView } from "@/protocol/views";

const MAX_PLAYERS = 15;

interface PlayerListProps {
  view: RoomView;
  onKick(player: PlayerView): void;
}

/**
 * Lista de jogadores da sala com presença ao vivo, host e ação de remover offline.
 */
export function PlayerList({ view, onKick }: PlayerListProps) {
  return (
    <section className="panel flex flex-col gap-4 p-5">
      <header className="flex items-center justify-between">
        <h2 className="font-display text-muted text-xs font-bold tracking-[0.3em] uppercase">
          {UI_MESSAGES.LOBBY.PLAYERS_TITLE}
        </h2>
        <span className="text-acid font-mono text-sm">
          {fillMessage(UI_MESSAGES.LOBBY.PLAYERS_COUNT, {
            count: view.players.length,
            max: MAX_PLAYERS,
          })}
        </span>
      </header>
      <ul className="flex flex-col gap-2">
        <AnimatePresence initial={false}>
          {view.players.map((player) => (
            <PlayerSlot
              key={player.id}
              player={player}
              isMe={player.id === view.meId}
              kickable={canKick(view, player)}
              onKick={() => onKick(player)}
            />
          ))}
        </AnimatePresence>
      </ul>
    </section>
  );
}

interface PlayerSlotProps {
  player: PlayerView;
  isMe: boolean;
  kickable: boolean;
  onKick(): void;
}

/**
 * Linha de um jogador: avatar, nome, etiquetas e ponto de presença.
 */
function PlayerSlot({ player, isMe, kickable, onKick }: PlayerSlotProps) {
  const offline = player.connection === "disconnected";
  return (
    <motion.li
      layout
      data-testid={`player-${player.name}`}
      initial={{ opacity: 0, x: -30, scale: 0.9, filter: "brightness(3)" }}
      animate={{ opacity: 1, x: 0, scale: 1, filter: "brightness(1)" }}
      exit={{ opacity: 0, scale: 0.8, filter: "blur(8px)" }}
      transition={{ type: "spring", stiffness: 420, damping: 30 }}
      className={cn(
        "bg-void/40 flex items-center gap-3 rounded-2xl border border-transparent p-2 pr-3",
        isMe && "border-crew/30 bg-crew/5",
      )}
    >
      <Avatar playerId={player.id} name={player.name} offline={offline} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className={cn("truncate font-semibold", offline && "text-muted")}>{player.name}</span>
        <div className="flex flex-wrap gap-1">
          {player.isHost ? (
            <Badge tone="acid">
              <Crown className="size-3" aria-hidden />
              {UI_MESSAGES.LOBBY.HOST}
            </Badge>
          ) : null}
          {isMe ? <Badge tone="crew">{UI_MESSAGES.LOBBY.YOU}</Badge> : null}
          {offline ? <Badge>{UI_MESSAGES.LOBBY.OFFLINE}</Badge> : null}
        </div>
      </div>
      {kickable ? (
        <button
          type="button"
          onClick={onKick}
          aria-label={`${UI_MESSAGES.LOBBY.KICK} ${player.name}`}
          className="text-muted hover:bg-impostor/15 hover:text-impostor flex size-11 items-center justify-center rounded-xl transition"
        >
          <UserX className="size-5" aria-hidden />
        </button>
      ) : (
        <span
          className={cn(
            "size-2.5 rounded-full",
            offline ? "bg-muted/40" : "animate-pulse-dot bg-acid text-acid/60",
          )}
          aria-hidden
        />
      )}
    </motion.li>
  );
}
