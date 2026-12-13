import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { UI_MESSAGES } from "@/constants/uiMessages";
import { ANA, BIA, CAIO, gameView } from "@/test/fixtures";
import { renderWithSocket } from "@/test/renderWithSocket";
import { LastGuessPage } from "../LastGuessPage";

const impostors = [{ id: BIA, name: "Bia", guessed: false, guess: null, correct: null }];

describe("LastGuessPage", () => {
  it("lets the impostor type and send a guess", async () => {
    const view = gameView(
      "LAST_GUESS",
      { myRole: "impostor", secretWord: null, impostors },
      { meId: BIA },
    );
    const { socket } = renderWithSocket(<LastGuessPage view={view} />);

    await userEvent.type(screen.getByLabelText(UI_MESSAGES.LAST_GUESS.PROMPT), "arroz");
    await userEvent.click(screen.getByRole("button", { name: UI_MESSAGES.LAST_GUESS.SUBMIT }));

    expect(socket.emitted).toContainEqual({ event: "guess:submit", payload: { guess: "arroz" } });
  });

  it("tells the impostor the guess was sent", () => {
    const view = gameView(
      "LAST_GUESS",
      { myRole: "impostor", secretWord: null, impostors: [{ ...impostors[0]!, guessed: true }] },
      { meId: BIA },
    );

    renderWithSocket(<LastGuessPage view={view} />);

    expect(screen.getByText(UI_MESSAGES.LAST_GUESS.SENT)).toBeInTheDocument();
  });

  it("shows the crew who the impostor was and keeps the word visible", () => {
    renderWithSocket(
      <LastGuessPage view={gameView("LAST_GUESS", { impostors }, { meId: CAIO })} />,
    );

    expect(screen.getByText("Bia")).toBeInTheDocument();
    expect(screen.getByText("Arroz")).toBeInTheDocument();
    expect(screen.queryByLabelText(UI_MESSAGES.LAST_GUESS.PROMPT)).toBeNull();
  });

  it("lets the host skip", async () => {
    const { socket } = renderWithSocket(
      <LastGuessPage view={gameView("LAST_GUESS", { impostors }, { meId: ANA })} />,
    );

    await userEvent.click(screen.getByRole("button", { name: UI_MESSAGES.LAST_GUESS.SKIP }));

    expect(socket.emitted).toContainEqual({ event: "round:skipGuess", payload: {} });
  });
});
