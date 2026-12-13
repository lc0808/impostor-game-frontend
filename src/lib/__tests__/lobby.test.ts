import { describe, expect, it } from "vitest";
import { ANA, BIA, lobbyView, player } from "@/test/fixtures";
import { canKick, playersNeededToStart } from "../lobby";

describe("playersNeededToStart", () => {
  it("is zero with three connected players", () => {
    expect(playersNeededToStart(lobbyView())).toBe(0);
  });

  it("ignores offline players", () => {
    const view = lobbyView();
    view.players[2] = { ...view.players[2]!, connection: "disconnected" };

    expect(playersNeededToStart(view)).toBe(1);
  });
});

describe("canKick", () => {
  it("lets the host kick an offline player", () => {
    const view = lobbyView();

    expect(canKick(view, player({ id: BIA, name: "Bia", connection: "disconnected" }))).toBe(true);
  });

  it("never allows kicking online players, yourself, or when not host", () => {
    const view = lobbyView();
    const offlineBia = player({ id: BIA, name: "Bia", connection: "disconnected" });

    expect(canKick(view, player({ id: BIA, name: "Bia" }))).toBe(false);
    expect(canKick(view, player({ id: ANA, name: "Ana", connection: "disconnected" }))).toBe(false);
    expect(canKick({ ...view, meId: BIA }, offlineBia)).toBe(false);
  });
});
