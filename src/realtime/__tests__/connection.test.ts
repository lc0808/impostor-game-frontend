import { beforeEach, describe, expect, it } from "vitest";
import { useRoomStore } from "@/store/roomStore";
import { useSessionStore } from "@/store/sessionStore";
import { FakeSocket } from "@/test/FakeSocket";
import { lobbyView } from "@/test/fixtures";
import { createConnection } from "../connection";
import type { GameSocket } from "../socket";

/**
 * Cria uma conexão com socket falso e devolve os dois.
 */
function setup() {
  const socket = new FakeSocket();
  const connection = createConnection(() => socket as unknown as GameSocket);
  return { socket, connection };
}

const session = () => useSessionStore.getState();

beforeEach(() => {
  session().clearSession();
  session().setStatus("idle");
  session().setNotice(null);
  useRoomStore.getState().reset();
});

describe("connection", () => {
  it("sends the current token and protocol version in the handshake", () => {
    const { socket, connection } = setup();
    session().setSession(
      { roomCode: "ABCDE", playerId: "p", sessionToken: "tok", snapshot: lobbyView() },
      "Ana",
    );

    connection.start();
    let auth: unknown;
    (socket.auth as (cb: (data: unknown) => void) => void)((data) => (auth = data));

    expect(auth).toEqual({ protocolVersion: 1, sessionToken: "tok" });
  });

  it("moves through connecting → connected → reconnecting", () => {
    const { socket, connection } = setup();

    connection.start();
    expect(session().status).toBe("connecting");
    socket.open();
    expect(session().status).toBe("connected");
    socket.fire("disconnect", "transport close");
    expect(session().status).toBe("reconnecting");
  });

  it("applies snapshots to the room store", () => {
    const { socket, connection } = setup();
    connection.start();

    socket.fire("room:snapshot", lobbyView());

    expect(useRoomStore.getState().view?.code).toBe("ABCDE");
  });

  it("clears everything when the session expired", () => {
    const { socket, connection } = setup();
    session().setSession(
      { roomCode: "ABCDE", playerId: "p", sessionToken: "tok", snapshot: lobbyView() },
      "Ana",
    );
    useRoomStore.getState().applySnapshot(lobbyView(), 0);
    connection.start();

    socket.fire(
      "connect_error",
      Object.assign(new Error("x"), { data: { code: "SESSION_EXPIRED" } }),
    );

    expect(session()).toMatchObject({ notice: "expired", sessionToken: null });
    expect(useRoomStore.getState().view).toBeNull();
  });

  it("marks outdated on protocol mismatch", () => {
    const { socket, connection } = setup();
    connection.start();

    socket.fire(
      "connect_error",
      Object.assign(new Error("x"), { data: { code: "PROTOCOL_MISMATCH" } }),
    );

    expect(session().status).toBe("outdated");
  });

  it("marks replaced when another tab takes over", () => {
    const { socket, connection } = setup();
    connection.start();
    socket.open();

    socket.fire("session:replaced");
    socket.fire("disconnect", "io server disconnect");

    expect(session().status).toBe("replaced");
  });

  it("marks failed when the manager gives up", () => {
    const { socket, connection } = setup();
    connection.start();

    socket.fire("reconnect_failed");

    expect(session().status).toBe("failed");
  });

  it("forgets the room after leaving", () => {
    const { connection } = setup();
    session().setSession(
      { roomCode: "ABCDE", playerId: "p", sessionToken: "tok", snapshot: lobbyView() },
      "Ana",
    );
    useRoomStore.getState().applySnapshot(lobbyView(), 0);

    connection.forgetRoom();

    expect(session().sessionToken).toBeNull();
    expect(useRoomStore.getState().view).toBeNull();
  });

  it("reacts to the browser going offline right away", () => {
    const { socket, connection } = setup();
    connection.start();
    socket.open();

    window.dispatchEvent(new Event("offline"));

    expect(session().status).toBe("reconnecting");
    expect(socket.engineClosed).toBe(1);
  });

  it("reconnects as soon as the browser is back online", () => {
    const { socket, connection } = setup();
    connection.start();
    socket.connected = false;
    socket.active = false;

    window.dispatchEvent(new Event("online"));

    expect(socket.active).toBe(true);
  });

  it("stops listening to the browser after dispose", () => {
    const { socket, connection } = setup();
    connection.start();
    socket.open();
    connection.dispose();

    window.dispatchEvent(new Event("offline"));

    expect(socket.engineClosed).toBe(0);
  });
});
