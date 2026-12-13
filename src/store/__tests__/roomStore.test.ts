import { beforeEach, describe, expect, it } from "vitest";
import { lobbyView } from "@/test/fixtures";
import { useRoomStore } from "../roomStore";

beforeEach(() => useRoomStore.getState().reset());

describe("roomStore.applySnapshot", () => {
  it("stores the view and the clock offset to the server", () => {
    const applied = useRoomStore.getState().applySnapshot(lobbyView({ serverNow: 5000 }), 3000);

    expect(applied).toBe(true);
    expect(useRoomStore.getState().view?.code).toBe("ABCDE");
    expect(useRoomStore.getState().clockOffset).toBe(2000);
  });

  it("ignores a snapshot with an older or equal version", () => {
    const store = useRoomStore.getState();
    store.applySnapshot(lobbyView({ stateVersion: 5 }), 0);

    expect(store.applySnapshot(lobbyView({ stateVersion: 5, hostId: "x" }), 0)).toBe(false);
    expect(store.applySnapshot(lobbyView({ stateVersion: 4, hostId: "x" }), 0)).toBe(false);
    expect(useRoomStore.getState().view?.hostId).not.toBe("x");
  });

  it("accepts any version from a different room", () => {
    const store = useRoomStore.getState();
    store.applySnapshot(lobbyView({ stateVersion: 9 }), 0);

    expect(store.applySnapshot(lobbyView({ stateVersion: 1, code: "ZZZZZ" }), 0)).toBe(true);
  });
});
