import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { ANA, BIA, CAIO, gameView } from "@/test/fixtures";
import { renderWithSocket } from "@/test/renderWithSocket";
import { ResultPage } from "../ResultPage";

const result = (winner: "crew" | "impostors", guess: string, correct: boolean) =>
  gameView(
    "RESULT",
    { winner, impostors: [{ id: BIA, name: "Bia", guessed: true, guess, correct }] },
    { scores: { [ANA]: 1, [BIA]: 0, [CAIO]: 1 } },
  );

describe("ResultPage", () => {
  it("reveals the word, the guess and who won", () => {
    renderWithSocket(<ResultPage view={result("crew", "feijão", false)} />);

    expect(screen.getByText("Arroz")).toBeInTheDocument();
    expect(screen.getByText("feijão")).toBeInTheDocument();
    expect(screen.getByText(UI_MESSAGES.RESULT.CREW_WON)).toBeInTheDocument();
  });

  it("announces when the impostor stole the win", () => {
    renderWithSocket(<ResultPage view={result("impostors", "arroz", true)} />);

    expect(screen.getByText(UI_MESSAGES.RESULT.IMPOSTORS_WON)).toBeInTheDocument();
  });

  it("shows the scoreboard in order", () => {
    renderWithSocket(<ResultPage view={result("crew", "x", false)} />);

    const rows = screen.getAllByTestId("score-row").map((r) => r.textContent);
    expect(rows[0]).toContain("Ana");
    expect(rows[2]).toContain("Bia");
  });

  it("gives the host the next steps", async () => {
    const { socket } = renderWithSocket(<ResultPage view={result("crew", "x", false)} />);

    await userEvent.click(screen.getByRole("button", { name: UI_MESSAGES.RESULT.NEXT_ROUND }));
    await userEvent.click(screen.getByRole("button", { name: UI_MESSAGES.RESULT.BACK_TO_LOBBY }));

    expect(socket.emitted.map((e) => e.event)).toEqual(["round:start", "room:backToLobby"]);
  });

  it("lets others wait for the host", () => {
    renderWithSocket(<ResultPage view={{ ...result("crew", "x", false), meId: CAIO }} />);

    expect(screen.queryByRole("button", { name: UI_MESSAGES.RESULT.NEXT_ROUND })).toBeNull();
    expect(screen.getByText("Esperando Ana decidir…")).toBeInTheDocument();
  });
});
