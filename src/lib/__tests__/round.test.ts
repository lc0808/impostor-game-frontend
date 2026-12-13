import { describe, expect, it } from "vitest";
import { ANA, BIA, CAIO, gameView, lobbyView } from "@/test/fixtures";
import { impostorOptions, maxImpostors, outcomeFor, sortScoreboard } from "../round";

describe("maxImpostors", () => {
  it.each([
    [2, 0],
    [3, 1],
    [5, 2],
  ])("%i connected → %i", (n, max) => {
    expect(maxImpostors(n)).toBe(max);
  });
});

describe("impostorOptions", () => {
  it("offers 1 up to the max for the connected players, at least 1", () => {
    expect(impostorOptions(lobbyView())).toEqual([1]);
  });
});

describe("sortScoreboard", () => {
  it("orders by points, then by name", () => {
    const view = lobbyView({ scores: { [ANA]: 1, [BIA]: 3, [CAIO]: 1 } });

    expect(sortScoreboard(view).map((r) => [r.name, r.points])).toEqual([
      ["Bia", 3],
      ["Ana", 1],
      ["Caio", 1],
    ]);
  });
});

describe("outcomeFor", () => {
  it("tells the viewer whether they won", () => {
    const crewWin = gameView("RESULT", { winner: "crew", myRole: "crew" });
    const impostorLost = gameView("RESULT", { winner: "crew", myRole: "impostor" });
    const impostorWon = gameView("RESULT", { winner: "impostors", myRole: "impostor" });
    const spectator = gameView("RESULT", { winner: "impostors", myRole: "spectator" });

    expect(outcomeFor(crewWin)).toBe("won");
    expect(outcomeFor(impostorLost)).toBe("lost");
    expect(outcomeFor(impostorWon)).toBe("won");
    expect(outcomeFor(spectator)).toBe("watched");
  });
});
