import { fillMessage, UI_MESSAGES } from "@/constants/uiMessages";
import type { RoomView } from "@/protocol/views";
import { Logo } from "../home/Logo";
import { SoundToggle } from "./SoundToggle";

/**
 * Cabeçalho das telas de jogo: marca, número da rodada e controle de som.
 */
export function GameHeader({ view }: { view: RoomView }) {
  return (
    <header className="flex items-center justify-between">
      <Logo size="sm" />
      <div className="flex items-center gap-2">
        {view.round ? (
          <span className="text-muted font-mono text-xs">
            {fillMessage(UI_MESSAGES.ROUND.ROUND_NUMBER, { n: view.round.number })}
          </span>
        ) : null}
        <SoundToggle />
      </div>
    </header>
  );
}
