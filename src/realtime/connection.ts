import { useRoomStore } from "@/store/roomStore";
import { useSessionStore } from "@/store/sessionStore";
import { PROTOCOL_VERSION } from "@/protocol/version";
import type { GameSocket } from "./socket";

export interface Connection {
  socket: GameSocket;
  start(): void;
  retry(): void;
  forgetRoom(): void;
  dispose(): void;
}

/**
 * Liga o socket às stores: autenticação no handshake, status da conexão e snapshots da sala.
 * É o único lugar que reage a eventos de conexão.
 */
export function createConnection(factory: () => GameSocket): Connection {
  const socket = factory();
  const session = () => useSessionStore.getState();
  const room = () => useRoomStore.getState();
  let replaced = false;
  let listening = false;

  /**
   * O navegador avisou que perdeu a rede: mostra o aviso já e derruba o transporte morto.
   */
  const onOffline = () => {
    if (replaced) return;
    session().setStatus("reconnecting");
    socket.io.engine?.close();
  };

  /**
   * A rede voltou: tenta reconectar na hora, sem esperar o próximo intervalo.
   */
  const onOnline = () => {
    if (!replaced && !socket.connected) socket.connect();
  };

  socket.auth = (cb: (data: object) => void) => {
    const token = session().sessionToken;
    cb({ protocolVersion: PROTOCOL_VERSION, ...(token ? { sessionToken: token } : {}) });
  };

  socket.on("connect", () => session().setStatus("connected"));

  socket.on("disconnect", (reason) => {
    if (replaced) return;
    session().setStatus(reason === "io client disconnect" ? "idle" : "reconnecting");
  });

  socket.on("connect_error", (error) => {
    const code = (error as Error & { data?: { code?: string } }).data?.code;
    if (code === "SESSION_EXPIRED") {
      forgetRoom();
      session().setNotice("expired");
      socket.connect();
      return;
    }
    if (code === "PROTOCOL_MISMATCH") {
      session().setStatus("outdated");
      socket.disconnect();
      return;
    }
    session().setStatus(socket.active ? "reconnecting" : "failed");
  });

  socket.on("room:snapshot", (view) => room().applySnapshot(view));

  socket.on("session:replaced", () => {
    replaced = true;
    session().setStatus("replaced");
  });

  socket.io.on("reconnect_failed", () => session().setStatus("failed"));

  /**
   * Abre a conexão (com o token salvo, se houver).
   */
  function start(): void {
    replaced = false;
    if (!listening) {
      window.addEventListener("offline", onOffline);
      window.addEventListener("online", onOnline);
      listening = true;
    }
    session().setStatus("connecting");
    socket.connect();
  }

  /**
   * Esquece a sala atual: limpa sessão e estado do jogo.
   */
  function forgetRoom(): void {
    session().clearSession();
    room().reset();
  }

  /**
   * Para de ouvir os eventos de rede do navegador.
   */
  function dispose(): void {
    window.removeEventListener("offline", onOffline);
    window.removeEventListener("online", onOnline);
    listening = false;
  }

  return { socket, start, retry: start, forgetRoom, dispose };
}
