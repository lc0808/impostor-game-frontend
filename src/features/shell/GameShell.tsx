import { MonitorSmartphone, Radar, RefreshCw } from "lucide-react";
import { Suspense, useEffect } from "react";
import { toast } from "sonner";
import { ConnectionOverlay } from "@/components/connection/ConnectionOverlay";
import { FullScreenMessage } from "@/components/connection/FullScreenMessage";
import { Button } from "@/components/ui/Button";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { useRoom } from "@/hooks/useRoom";
import type { RoomView } from "@/protocol/views";
import { getConnection } from "@/realtime/instance";
import { useSessionStore } from "@/store/sessionStore";
import { LobbyPage } from "../lobby/LobbyPage";
import { LastGuessPage, ResultPage, RoundPage } from "./lazyScreens";

/**
 * Decide o que mostrar a partir da sessão e do snapshot: a fase da sala manda, não a URL.
 * Sem sessão, mostra o conteúdo da rota (home, criar, entrar).
 */
export function GameShell({ children }: { children: React.ReactNode }) {
  const status = useSessionStore((s) => s.status);
  const token = useSessionStore((s) => s.sessionToken);
  const notice = useSessionStore((s) => s.notice);
  const view = useRoom();

  useEffect(() => {
    if (notice !== "expired") return;
    toast.error(UI_MESSAGES.CONNECTION.EXPIRED);
    useSessionStore.getState().setNotice(null);
  }, [notice]);

  if (status === "outdated") {
    return (
      <FullScreenMessage
        icon={<RefreshCw className="text-acid size-12" aria-hidden />}
        title={UI_MESSAGES.CONNECTION.OUTDATED_TITLE}
        action={
          <Button onClick={() => location.reload()}>
            {UI_MESSAGES.CONNECTION.OUTDATED_ACTION}
          </Button>
        }
      />
    );
  }

  if (status === "replaced") {
    return (
      <FullScreenMessage
        icon={<MonitorSmartphone className="text-crew size-12" aria-hidden />}
        title={UI_MESSAGES.CONNECTION.REPLACED_TITLE}
        text={UI_MESSAGES.CONNECTION.REPLACED_TEXT}
        action={
          <Button variant="crew" onClick={() => getConnection().retry()}>
            {UI_MESSAGES.CONNECTION.REPLACED_ACTION}
          </Button>
        }
      />
    );
  }

  const overlay = <ConnectionOverlay status={status} onRetry={() => getConnection().retry()} />;

  if (token && !view) {
    return (
      <>
        {overlay}
        <FullScreenMessage
          icon={
            <Radar className="text-crew size-12 animate-spin [animation-duration:2s]" aria-hidden />
          }
          title={UI_MESSAGES.CONNECTION.LOADING}
        />
      </>
    );
  }

  if (token && view) {
    return (
      <>
        {overlay}
        <Suspense fallback={<PhaseLoading />}>
          <PhaseScreen view={view} />
        </Suspense>
      </>
    );
  }

  return (
    <>
      {overlay}
      {children}
    </>
  );
}

/**
 * Tela da fase atual da sala; a chave por fase reinicia as animações de entrada.
 */
function PhaseScreen({ view }: { view: RoomView }) {
  switch (view.phase) {
    case "LOBBY":
      return <LobbyPage key="lobby" view={view} />;
    case "PLAYING":
      return <RoundPage key={`round-${view.round?.number ?? 0}`} view={view} />;
    case "LAST_GUESS":
      return <LastGuessPage key="last-guess" view={view} />;
    case "RESULT":
      return <ResultPage key="result" view={view} />;
  }
}

/**
 * Tela curta enquanto o código da fase é baixado (só na primeira vez).
 */
function PhaseLoading() {
  return (
    <FullScreenMessage
      icon={
        <Radar className="text-crew size-12 animate-spin [animation-duration:2s]" aria-hidden />
      }
      title={UI_MESSAGES.CONNECTION.LOADING}
    />
  );
}
