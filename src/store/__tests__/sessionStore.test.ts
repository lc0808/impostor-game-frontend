import { beforeEach, describe, expect, it } from "vitest";
import { lobbyView } from "@/test/fixtures";
import { SESSION_STORAGE_KEY, useSessionStore } from "../sessionStore";

beforeEach(() => useSessionStore.getState().clearSession());

describe("sessionStore", () => {
  it("saves token, room and name from a join result into localStorage", () => {
    useSessionStore
      .getState()
      .setSession(
        { roomCode: "ABCDE", playerId: "p1", sessionToken: "tok", snapshot: lobbyView() },
        "Ana",
      );

    const saved = JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY)!) as { state: unknown };
    expect(saved.state).toEqual({ sessionToken: "tok", roomCode: "ABCDE", lastName: "Ana" });
  });

  it("does not persist the connection status", () => {
    useSessionStore.getState().setStatus("reconnecting");

    expect(localStorage.getItem(SESSION_STORAGE_KEY)).not.toContain("reconnecting");
  });

  it("clears the session but keeps the last name", () => {
    const store = useSessionStore.getState();
    store.setSession(
      { roomCode: "ABCDE", playerId: "p1", sessionToken: "tok", snapshot: lobbyView() },
      "Ana",
    );

    store.clearSession();

    expect(useSessionStore.getState()).toMatchObject({
      sessionToken: null,
      roomCode: null,
      lastName: "Ana",
    });
  });
});
