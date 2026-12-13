import { LogOut } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { fillMessage, UI_MESSAGES } from "@/constants/uiMessages";
import { useAction } from "@/hooks/useAction";
import type { PlayerView, RoomView } from "@/protocol/views";
import { getConnection } from "@/realtime/instance";
import { Logo } from "../home/Logo";
import { FxToggle } from "../shell/FxToggle";
import { ConfirmModal } from "./ConfirmModal";
import { HostPanel } from "./HostPanel";
import { prefetchGameScreens } from "../shell/lazyScreens";
import { SettingsPanel } from "./SettingsPanel";
import { PlayerList } from "./PlayerList";
import { RoomCodeHero } from "./RoomCodeHero";

/**
 * Lobby da sala: código para convidar, jogadores ao vivo e controles do host.
 */
export function LobbyPage({ view }: { view: RoomView }) {
  const navigate = useNavigate();
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [kickTarget, setKickTarget] = useState<PlayerView | null>(null);
  const leave = useAction("room:leave");
  const kick = useAction("room:kick");

  useEffect(() => prefetchGameScreens(), []);
  useHostChangeToast(view);

  /**
   * Sai da sala e volta para a home.
   */
  async function confirmLeaving() {
    const res = await leave.run({});
    if (!res.ok) return;
    getConnection().forgetRoom();
    navigate("/");
  }

  /**
   * Remove o jogador offline escolhido.
   */
  async function confirmKick() {
    if (!kickTarget) return;
    await kick.run({ playerId: kickTarget.id });
    setKickTarget(null);
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 pt-6 pb-10">
      <header className="flex items-center justify-between">
        <Logo size="sm" />
        <button
          type="button"
          onClick={() => setConfirmLeave(true)}
          className="text-muted hover:text-impostor flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm transition"
        >
          <LogOut className="size-4" aria-hidden />
          {UI_MESSAGES.LOBBY.LEAVE}
        </button>
      </header>
      <RoomCodeHero code={view.code} />
      <PlayerList view={view} onKick={setKickTarget} />
      <div className="mt-auto flex flex-col gap-3">
        <SettingsPanel view={view} />
        <HostPanel view={view} />
        <div className="flex justify-center">
          <FxToggle />
        </div>
      </div>

      <ConfirmModal
        open={confirmLeave}
        title={UI_MESSAGES.LOBBY.LEAVE_CONFIRM_TITLE}
        text={UI_MESSAGES.LOBBY.LEAVE_CONFIRM_TEXT}
        confirmLabel={UI_MESSAGES.LOBBY.LEAVE_CONFIRM}
        cancelLabel={UI_MESSAGES.LOBBY.CANCEL}
        loading={leave.pending}
        onConfirm={confirmLeaving}
        onClose={() => setConfirmLeave(false)}
      />
      <ConfirmModal
        open={!!kickTarget}
        title={fillMessage(UI_MESSAGES.LOBBY.KICK_CONFIRM_TITLE, { name: kickTarget?.name ?? "" })}
        text={UI_MESSAGES.LOBBY.KICK_CONFIRM_TEXT}
        confirmLabel={UI_MESSAGES.LOBBY.KICK_CONFIRM}
        cancelLabel={UI_MESSAGES.LOBBY.CANCEL}
        loading={kick.pending}
        onConfirm={confirmKick}
        onClose={() => setKickTarget(null)}
      />
    </main>
  );
}

/**
 * Avisa quando o host da sala muda.
 */
function useHostChangeToast(view: RoomView) {
  const previous = useRef(view.hostId);
  useEffect(() => {
    if (previous.current === view.hostId) return;
    previous.current = view.hostId;
    const host = view.players.find((p) => p.id === view.hostId);
    if (host) toast(fillMessage(UI_MESSAGES.LOBBY.HOST_CHANGED, { name: host.name }));
  }, [view.hostId, view.players]);
}
